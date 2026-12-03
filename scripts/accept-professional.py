"""Full local candidate acceptance. No Git/network writes or installation."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys
from pathlib import Path
from importlib.metadata import PackageNotFoundError, version
ROOT=Path(__file__).resolve().parents[1]
E2E='labs/v3/tests/e2e/'
ENGINES=('chromium','firefox','webkit')
DESIGN={'design_smoke.py':51,'instrument_smoke.py':23,'academy_smoke.py':33,'advanced_design_smoke.py':22,'experiment_smoke.py':20}
IGNORED={'.git','dist','node_modules','__pycache__','.venv','venv'}

def manifest():
    return {p.relative_to(ROOT).as_posix():hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(ROOT.rglob('*')) if p.is_file() and not IGNORED.intersection(p.relative_to(ROOT).parts)}

def plan(npm):
    yield ('generated',['node','labs/v3/scripts/verify-generated.cjs','.'],None,'none',0)
    yield ('node',[npm,'test'],None,'node',478)
    yield ('build',[npm,'run','build'],None,'none',0)
    yield ('launcher',[sys.executable,E2E+'test_engine.py'],None,'unittest',7)
    yield ('acceptance-contract',[sys.executable,'scripts/test_accept_professional.py'],None,'unittest',14)
    for engine in ENGINES:
        for script,n in DESIGN.items():
            for mode in ('portable','modular'):
                yield (f'{engine}-{script[:-3]}-{mode}',[sys.executable,E2E+script]+(['--modular'] if mode=='modular' else []),engine,'pass',n+int(script=='academy_smoke.py' and mode=='modular'))
        yield (f'{engine}-chart',[sys.executable,E2E+'test_chart_accessibility_fixture.py'],engine,'pass',13)
        yield (f'{engine}-preview',[sys.executable,E2E+'preview_smoke.py'],engine,'pass',98)
        yield (f'{engine}-integrated',[sys.executable,E2E+'integrated_smoke.py','.'],engine,'pass',2)
        if engine=='chromium':
            yield ('chromium-native-audio',[sys.executable,E2E+'test_native_audio_fixture.py'],engine,'pass',11)
            for mode in ('portable','modular'):
                yield (f'chromium-legacy-{mode}',[sys.executable,'tests/e2e/browser_smoke.py','--hosted']+(['--modular'] if mode=='modular' else []),engine,'pass',12)

def count(log,kind,expected):
    if kind=='none':return 0
    if kind=='node':
        get=lambda key:[int(n) for n in re.findall(r'^# '+key+r' (\d+)\s*$',log,re.M)]
        tests,passed=get('tests'),get('pass')
        if tests!=[111,367] or passed!=tests or any(get('fail')+get('cancelled')+get('skipped')+get('todo')) or any(len(get(k))!=2 for k in ('fail','cancelled','skipped','todo')):raise ValueError('Unexpected TAP results')
        actual=sum(passed)
    elif kind=='unittest':
        m=re.search(r'^Ran (\d+) tests?\b',log,re.M)
        if not m or not re.search(r'^OK\s*$',log,re.M):raise ValueError('Incomplete unittest summary')
        actual=int(m.group(1))
    else:
        if re.search(r'^SKIP\b',log,re.M):raise ValueError('Skipped browser check')
        actual=len(re.findall(r'^PASS\b',log,re.M))
    if actual!=expected:raise ValueError(f'Expected {expected} checks, got {actual}')
    return actual

def check_playwright(expected, installed):
    if installed!=expected:
        raise ValueError(f'Browser toolchain mismatch: expected Playwright {expected}; found {installed or "not installed"}. Install requirements-browser.txt.')

def browser_versions():
    pins=re.findall(r'^playwright==(\d+\.\d+\.\d+)\s*$',(ROOT/'requirements-browser.txt').read_text(encoding='utf-8'),re.M)
    if len(pins)!=1:raise ValueError('Expected one exact Playwright pin in requirements-browser.txt')
    try: installed=version('playwright')
    except PackageNotFoundError: installed=None
    return pins[0],installed

def verify_engine(log,engine):
    identities=re.findall(r'^Browser engine: ([a-z]+)\s*$',log,re.M)
    if identities!=[engine]:raise ValueError('Wrong/missing engine identity')

def main():
    p=argparse.ArgumentParser();p.add_argument('--report',type=Path);p.add_argument('--list',action='store_true');args=p.parse_args()
    npm=shutil.which('npm.cmd' if os.name=='nt' else 'npm')
    if not npm:raise SystemExit('npm not found')
    gates=list(plan(npm));total=sum(x[4] for x in gates)
    if args.list:
        for name,_,engine,kind,n in gates:print(name,engine or '-',n)
        print(f'{len(gates)} gates; {total} expected checks');return 0
    if not args.report:p.error('--report is required')
    report=args.report.resolve()
    if report==ROOT or ROOT in report.parents or report.exists():p.error('Choose a new report directory outside source')
    report.mkdir(parents=True);before=manifest();state={'status':'INCOMPLETE','expected_checks':total,'passed_checks':0,'gates':[],'source_sha256':before,'runner_version':5,'remote_ci':'NOT_RUN','deployment_safety':'NOT_VERIFIED','physical_microphone':'NOT_VERIFIED'}
    def save(): (report/'acceptance.json').write_text(json.dumps(state,indent=2)+'\n',encoding='utf-8')
    save()
    env=os.environ.copy()
    for k in ('PREVIEW_MODE','SIGNALLAB_BROWSER','CHROMIUM_PATH','CHROMIUM','PYTHONOPTIMIZE','NODE_OPTIONS'):env.pop(k,None)
    env['PYTHONUTF8']='1';env['PYTHONIOENCODING']='utf-8'
    try:
        if sys.flags.optimize:raise ValueError('Python assertions must be enabled')
        expected,installed=browser_versions()
        state['playwright']={'expected':expected,'installed':installed}
        save()
        for i,(name,cmd,engine,kind,n) in enumerate(gates,1):
            print('GATE:',name,flush=True);log=report/f'{i:02d}-{name}.log';entry={'gate':name,'status':'FAIL','log':log.name};state['gates'].append(entry)
            e=env.copy()
            if engine:
                check_playwright(expected,installed)
                e['SIGNALLAB_BROWSER']=engine
            with log.open('wb') as f:
                result=subprocess.run(cmd,cwd=ROOT,env=e,stdout=f,stderr=subprocess.STDOUT,timeout=300,check=False)
            entry['exit_code']=result.returncode
            if result.returncode:raise ValueError(f'{name} exit code {result.returncode}')
            output=log.read_text(encoding='utf-8',errors='replace')
            if engine:verify_engine(output,engine)
            entry['passed']=count(output,kind,n);entry['status']='PASS';state['passed_checks']+=entry['passed'];save()
        if before!=manifest():raise ValueError('Unexpected source modification during tests')
        if state['passed_checks']!=total:raise ValueError('Incomplete test counts')
        state['status']='LOCAL_ACCEPTANCE_COMPLETE_REMOTE_REVIEW_REQUIRED'
    except (OSError,ValueError,subprocess.SubprocessError) as exc:state['blocker']=str(exc)
    finally:save()
    print(state['status'],report/'acceptance.json');return int(state['status']=='INCOMPLETE')
if __name__=='__main__':sys.exit(main())

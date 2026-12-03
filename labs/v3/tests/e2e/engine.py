"""Explicit Playwright engine selection; Chromium remains the default."""
import os

ENGINES = ('chromium', 'firefox', 'webkit')

def launch_browser(playwright, *, environ=None):
    env = os.environ if environ is None else environ
    engine = env.get('SIGNALLAB_BROWSER', 'chromium')
    if engine not in ENGINES:
        raise ValueError(f'Unsupported SIGNALLAB_BROWSER: {engine!r}')
    options = {}
    if engine == 'chromium':
        executable = env.get('CHROMIUM_PATH') or env.get('CHROMIUM')
        if executable:
            options['executable_path'] = executable
    print(f'Browser engine: {engine}', flush=True)
    return getattr(playwright, engine).launch(**options)

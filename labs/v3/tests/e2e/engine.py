"""Explicit Playwright engine selection; Chromium remains the default."""
import os
import time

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

def wait_for_condition(page, expression, arg=None, timeout=10000):
    deadline = time.monotonic() + timeout / 1000.0
    while True:
        try:
            result = page.evaluate(expression, arg) if arg is not None else page.evaluate(expression)
            if result:
                return result
        except Exception:
            pass
        if time.monotonic() >= deadline:
            raise TimeoutError(f'Timed out waiting for condition: {expression}')
        page.wait_for_timeout(50)

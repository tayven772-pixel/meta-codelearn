"""Local browser regression for guest selection across protected lesson sign-in.
Run META_LEVEL_DEV_URL=http://127.0.0.1:4182 python tests/browser/guest-difficulty-smoke.py.
No external account or network access.
"""
import json, os, re
from pathlib import Path
from urllib.parse import parse_qs, urlsplit
from playwright.sync_api import sync_playwright, expect

base = os.environ['META_LEVEL_DEV_URL']
source = Path('src/data/courses/python.ts').read_text().split('= ', 1)[1].strip().rstrip(';')
advanced = next(l for l in json.loads(source)['lessons'] if l['id'] == 'conversion-and-exceptions')
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE', '/usr/bin/chromium'), args=['--no-sandbox', '--disable-dev-shm-usage'])
    page = browser.new_page(viewport={'width': 390, 'height': 844})
    fixture = {'id': None, 'outage': False}
    def route(r):
        if not r.request.url.startswith(base): return r.abort()
        if '/api/auth/me' in r.request.url:
            if fixture['outage']: return r.fulfill(status=503, json={'authenticated': False})
            if not fixture['id']: return r.fulfill(status=200, json={'authenticated': False})
            return r.fulfill(status=200, json={'authenticated': True, 'user': {'id': fixture['id'], 'email': fixture['id']+'@test.invalid', 'verified': True, 'provider': 'firebase', 'signInProvider': 'password'}})
        if '/api/auth/discord/me' in r.request.url: return r.fulfill(status=200, json={'authenticated': False})
        if '/api/' in r.request.url: return r.fulfill(status=503, json={'error': 'Test unavailable'})
        return r.continue_()
    page.route('**/*', route)
    page.goto(base)
    page.wait_for_load_state('networkidle')
    page.evaluate("""localStorage.setItem('meta-progress-v1:guest', JSON.stringify({completedLessonIds:['private-guest-marker'], completedQuizLessonIds:['private-guest-quiz']}))""")
    page.reload()
    page.wait_for_load_state('networkidle')
    page.get_by_test_id('button-skill-level-pro').click()
    expect(page.get_by_test_id('experience-start')).to_have_attribute('href', '/courses/python/lesson/conversion-and-exceptions')
    page.get_by_test_id('experience-start').click()
    expect(page).to_have_url(re.compile(r"/sign-in\?"))
    destination = parse_qs(urlsplit(page.url).query)['next'][0]
    fixture['id'] = 'new-learner'
    # Mock verified sign-in by returning the account on the next page load.
    page.goto(base+destination)
    expect(page.get_by_text('Pro practice', exact=False)).to_be_visible(timeout=3000)
    expect(page.get_by_test_id('toggle-lesson-example')).to_have_attribute('aria-expanded', 'false')
    assert page.evaluate("""JSON.parse(localStorage.getItem('meta-progress-v1:email-new-learner')).completedLessonIds""") == []
    assert page.evaluate("""JSON.parse(localStorage.getItem('meta-progress-v1:email-new-learner')).completedQuizLessonIds ?? []""") == []
    page.locator('#course-answer').fill(advanced['exercise']['acceptedAnswers'][0])
    page.get_by_role('button', name='Check answer').click()
    expect(page.get_by_text('You need 3 correct to pass.', exact=False)).to_be_visible()
    print('Guest Pro choice persists through mocked verified sign-in; no guest completion copied; Pro guidance and threshold apply.')
    fixture['id'] = None
    page.goto(base)
    page.wait_for_load_state('networkidle')
    page.get_by_test_id('button-skill-level-pro').click()
    page.get_by_test_id('experience-start').click()
    expect(page).to_have_url(re.compile(r"/sign-in\?"))
    destination = parse_qs(urlsplit(page.url).query)['next'][0]
    page.evaluate("""localStorage.setItem('meta-progress-v1:email-existing', JSON.stringify({completedLessonIds:['existing-work'], skillLevel:'intermediate'}))""")
    fixture['id'] = 'existing'
    page.goto(base+destination)
    expect(page.get_by_text('Intermediate practice', exact=False)).to_be_visible()
    assert page.evaluate("JSON.parse(localStorage.getItem('meta-progress-v1:email-existing')).completedLessonIds") == ['existing-work']
    fixture['id'] = 'different'
    page.goto(base+destination)
    expect(page.get_by_text('Beginner practice', exact=False)).to_be_visible()
    print('Existing preference and completions preserved; guest choice consumed once and not reused by a different account.')

    fixture['id'] = None
    fixture['outage'] = True
    page.goto(base)
    page.wait_for_load_state('networkidle')
    page.get_by_test_id('button-skill-level-pro').click()
    page.get_by_test_id('experience-start').click()
    expect(page).to_have_url(re.compile(r"/sign-in\?"))
    fixture['outage'] = False
    fixture['id'] = 'restored'
    page.goto(base+destination)
    expect(page.get_by_text('Beginner practice', exact=False)).to_be_visible()
    print('Temporary authentication outage does not transfer guest choice into a restored session.')
    browser.close()

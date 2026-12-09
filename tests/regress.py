# 회귀테스트: docs/ 를 로컬 서버(python3 -m http.server 8765 --directory docs)로 띄운 뒤 실행
# python3 tests/regress.py http://localhost:8765
import asyncio, sys
from playwright.async_api import async_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765'
EP='script.google.com/macros/s/AKfycbw2sM3Yo2qOOEJSVyAXoI34MWbL98fzXsrOhH_4WEtxBNMJgbFftGYQpN1QeKgETMuO/exec'
fails=[]
def check(c,msg): print(('PASS ' if c else 'FAIL ')+msg); (None if c else fails.append(msg))
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        posted=[]; pushed=[]
        async def handler(r):
            u=r.request.url
            if EP in u: posted.append(r.request.post_data); await r.fulfill(status=200, headers={'Access-Control-Allow-Origin':'*'}, body='{"code":"OK"}')
            elif u.startswith('https://ntfy.sh/'): pushed.append(r.request.post_data); await r.fulfill(status=200, headers={'Access-Control-Allow-Origin':'*'}, body='{}')
            elif 'localhost' in u: await r.continue_()
            else: await r.abort()
        for path in ['/','/services/','/services/medical-coordination/','/services/personal-accompaniment/','/services/documents-insurance/']:
            pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e: errs.append(str(e)))
            await pg.route('**/*',handler); r=await pg.goto(BASE+path)
            check(r.status==200 and not errs, f'page {path} loads (status {r.status}, js errors {errs})')
            # every internal link resolves
            hrefs=await pg.eval_on_selector_all('a[href]','as=>as.map(a=>a.href)')
            for h in set(hrefs):
                if h.startswith(BASE):
                    rr=await pg.request.get(h.split('#')[0]); check(rr.status==200, f'  link {h.replace(BASE,"")} -> {rr.status}')
            await pg.close()
        # 사진: 모두 Unsplash 공식 서버, readdy 없음, 못 불러오면 숨김 처리
        pg=await b.new_page(); await pg.route('**/*',handler)
        for path in ['/','/services/','/services/medical-coordination/','/services/personal-accompaniment/','/services/documents-insurance/']:
            await pg.goto(BASE+path)
            srcs=await pg.eval_on_selector_all('img','is=>is.map(i=>i.getAttribute("src")).filter(s=>s&&!s.includes("assets/"))')
            check(all(x.startswith('https://images.unsplash.com/photo-') for x in srcs) and srcs, f'photos {path}: {len(srcs)} from Unsplash, none from readdy')
            hidden=await pg.evaluate("[...document.images].filter(i=>i.getAttribute('src')&&!i.getAttribute('src').includes('assets/')).every(i=>i.style.visibility==='hidden')")
            check(hidden, f'photos {path}: blocked images are hidden, not shown broken')
        expect={'/services/medical-coordination/':['hospital and department that fit','referral letter','cost guide','No commission' if False else 'no commission','₩80,000'],
                '/services/personal-accompaniment/':['licensed nurse','English, Chinese, Japanese or Vietnamese','On-the-spot interpretation','written summary','₩320,000'],
                '/services/documents-insurance/':['diagnosis certificates','private insurer','English documents','₩30,000'],
                '/services/':['Visits we accompany','Surgery','Cancer care','Korean National Health Insurance','₩80,000','0% hospital commission'],
                '/':['For foreign residents with Korean National Health Insurance','Surgery or cancer care in Korea?','speaks your language','₩80,000','per hour','₩320,000','Why Care Bridge?','0% hospital commission','Your health insurance still applies','How it works','Four short fields']}
        for path,phr in expect.items():
            await pg.goto(BASE+path); t=await pg.text_content('main')
            miss=[x for x in phr if x not in t]; check(not miss, f'content {path} {miss or "ok"}')
        await pg.goto(BASE+'/')
        order=await pg.evaluate("[...document.querySelectorAll('main > section')].map(s=>s.id).filter(Boolean)")
        for old in ['₩60,000','₩240,000']:
            check(old not in t, f'old price {old} gone from home')
        check(order==['top','services','why','journey','pricing','consultation'],'home is short: hero, services, why, how, pricing, form (%s)'%order)
        t=await pg.text_content('main')
        for gone in ['Guests who have walked this way','Eleanor W.','Airport pick-up','A seamless stay','Travel dates','Country of residence','aesthetic','cosmetic']:
            check(gone.lower() not in t.lower(), f'home no longer shows "{gone}"')
        rr=await pg.request.get(BASE+'/services/a-seamless-stay/'); html=await rr.text()
        check(rr.status==200 and 'url=../documents-insurance/' in html,'old seamless-stay link redirects to documents & insurance')
        allt=''
        for path in ['/','/services/','/services/medical-coordination/','/services/personal-accompaniment/','/services/documents-insurance/']:
            await pg.goto(BASE+path); allt+=await pg.text_content('body')
        check('english-speaking' not in allt.lower() and 'seamless stay' not in allt.lower() and 'sightseeing' not in allt.lower(),'no English-only or travel/sightseeing wording left')
        check('partner hospital' not in allt.lower() and 'partner clinic' not in allt.lower(),'no "partner hospitals" wording anywhere')
        await pg.close()
        pg=await b.new_page(viewport={'width':1440,'height':800}); await pg.route('**/*',handler); await pg.goto(BASE+'/')
        logo=await pg.evaluate("(()=>{const i=document.querySelector('#site-header img');return [i.getAttribute('src'), i.naturalWidth, i.getBoundingClientRect().height]})()")
        check(logo[0].endswith('assets/logo.svg') and logo[1]>0 and logo[2]>=28,'header logo loads, shown large (%dpx tall)'%logo[2])
        htxt=(await pg.text_content('#site-header a')).strip().upper()
        check('CARE BRIDGE' not in htxt and 'NURSE' in htxt,'header: no "Care Bridge" text, small Nurse Accompaniment label')
        flogo=await pg.evaluate("(()=>{const i=document.querySelector('footer img');return [i.getAttribute('src'), i.naturalWidth]})()")
        check(flogo[0].endswith('logo-light.svg') and flogo[1]>0,'footer light logo loads')
        fav=await pg.get_attribute('link[rel=icon]','href'); rr=await pg.request.get(BASE+'/'+fav.lstrip('./')); check(rr.status==200,'favicon loads')
        svg=(await (await pg.request.get(BASE+'/assets/logo.svg')).text())
        check('255,255,255' not in svg,'logo has no white background')
        await pg.close()
        pg=await b.new_page(viewport={'width':390,'height':800}); await pg.route('**/*',handler); await pg.goto(BASE+'/')
        await pg.click('#menu-toggle'); check(await pg.get_attribute('#menu-toggle','aria-expanded')=='true','mobile menu opens')
        await pg.set_viewport_size({'width':1440,'height':900})
        check(await pg.evaluate("!document.querySelector('#review-quote') && !document.querySelector('#gallery-modal')"),'reviews and gallery removed from home')
        check((await pg.evaluate('window.CAREBRIDGE_FORM_ENDPOINT')).endswith('/exec'),'endpoint configured')
        req=await pg.eval_on_selector_all('#carebridge-consultation-form [required]','els=>els.map(e=>e.name)')
        check(req==['name','email','phone','visit_date'],'exactly 4 required fields: %s'%req)
        check(await pg.evaluate("!document.getElementById('cb-country') && !document.getElementById('cb-dates')"),'country and travel dates fields removed')
        opts=await pg.eval_on_selector_all('input[name=service][type=radio]','os=>os.map(o=>o.value)')
        check(opts==['Surgery','Cancer care','Detailed tests or test results','Hospital stay','Other / not sure yet'],'visit type is one-choice radio (%s)'%opts)
        nh=await pg.eval_on_selector_all('input[name=nhis]','os=>os.map(o=>o.value)')
        check(len(nh)==4 and 'Yes, through work' in nh,'NHIS question offered (optional)')
        ftxt=await pg.text_content('#consultation')
        check('₩80,000' in ftxt and 'per hour' in ftxt,'price shown next to the form')
        body=await pg.text_content('body')
        check('12 hours' in body,'reply wording: within 12 hours')
        await pg.fill('#cb-name','Jane'); await pg.fill('#cb-email','jane@example.com')
        await pg.click('#form-submit'); await pg.wait_for_timeout(300)
        check(len(posted)==0,'phone is required (blocked without phone)')
        await pg.fill('#cb-phone','abc'); await pg.click('#form-submit'); await pg.wait_for_timeout(300)
        check(len(posted)==0,'invalid phone blocked')
        await pg.fill('#cb-phone','010 1234 5678')
        await pg.click('#form-submit'); await pg.wait_for_timeout(300)
        check(len(posted)==0,'visit date is required (blocked without it)')
        mn=await pg.get_attribute('#cb-visit','min'); import datetime as _d
        check(mn==_d.date.today().isoformat(),'visit date cannot be in the past (min=%s)'%mn)
        await pg.fill('#cb-visit','2027-03-05')
        await pg.click('#form-submit'); await pg.wait_for_timeout(500)
        check(len(posted)==1 and 'visit_date=2027-03-05' in posted[0] and 'phone=010+1234+5678' in posted[0],'4 fields alone are enough to send')
        await pg.click('#form-again')
        await pg.fill('#cb-name','Jane'); await pg.fill('#cb-email','jane2@example.com'); await pg.fill('#cb-phone','010 1234 5678'); await pg.fill('#cb-visit','2027-03-06')
        await pg.click('#cb-more summary')
        await pg.check('input[value="Cancer care"]'); await pg.check('input[value="Yes, through work"]'); await pg.check('input[value="中文"]')
        await pg.fill('#cb-message','Seoul National University Hospital')
        await pg.click('#form-submit'); await pg.wait_for_timeout(500)
        from urllib.parse import parse_qs
        q=parse_qs(posted[-1]) if len(posted)==2 else {}
        check(q.get('service')==['Cancer care'] and q.get('message',[''])[0].startswith('National Health Insurance: Yes, through work\nLanguage: 中文\nSeoul National') ,'optional answers sent: visit type + NHIS/language in message (%s)'%q.get('message'))
        check(await pg.is_visible('#form-success'),'success message shown')
        await pg.wait_for_timeout(300)
        import json as _j
        check(len(pushed)==2 and _j.loads(pushed[0])['topic']=='carebridge-oszufbatef','phone push sent to ntfy topic')
        check(all('jane' not in x.lower() and '1234' not in x for x in pushed),'push contains no name/email/phone')
        check(len(pushed)==2 and 'Cancer care' in _j.loads(pushed[1])['message'] and '2027-03-06' in _j.loads(pushed[1])['message'],'push shows visit type + visit date')
        await pg.click('#form-again'); await pg.fill('#cb-name','Bot'); await pg.fill('#cb-email','bot@example.com'); await pg.fill('#cb-phone','+1 555 000 0000'); await pg.fill('#cb-visit','2027-01-01')
        await pg.evaluate("document.getElementById('cb-website-alt').value='spam'")
        await pg.click('#form-submit'); await pg.wait_for_timeout(500)
        check(len(posted)==2 and len(pushed)==2,'honeypot submission is not sent or pushed')
        await b.close()
        # 메뉴: Our services에 마우스를 대면 서비스 3개 드롭다운 → 누르면 세부 페이지로
        b=await p.chromium.launch()
        for path in ['/','/services/','/services/documents-insurance/']:
            pg=await b.new_page(viewport={'width':1440,'height':900}); await pg.route('**/*',handler); await pg.goto(BASE+path)
            dd='#services-menu ul'
            check(not await pg.is_visible(dd),f'{path}: dropdown hidden before hover')
            await pg.hover('#services-menu > a'); await pg.wait_for_timeout(350)
            check(await pg.is_visible(dd),f'{path}: dropdown opens on hover')
            items=await pg.eval_on_selector_all('#services-menu ul a','els=>els.map(e=>[e.textContent.trim(),e.href])')
            check(len(items)==4 and 'Hospital matching' in items[0][0] and 'Nurse accompaniment' in items[1][0] and 'Documents & insurance' in items[2][0],f'{path}: 3 services + all-services listed')
            await pg.click('#services-menu ul a >> nth=1'); await pg.wait_for_load_state()
            check(pg.url.endswith('/services/personal-accompaniment/'),f'{path}: click goes to detail page ({pg.url.replace(BASE,"")})')
            await pg.mouse.move(700,600); await pg.wait_for_timeout(350)
            check(not await pg.is_visible(dd),f'{path}: dropdown closes when mouse leaves')
            await pg.click('#logo-home'); await pg.wait_for_load_state()
            check(pg.url.rstrip('/')==BASE,f'{path}: logo returns to home page')
            await pg.close()
        pg=await b.new_page(viewport={'width':1440,'height':900}); await pg.route('**/*',handler); await pg.goto(BASE+'/#pricing'); await pg.wait_for_timeout(300)
        await pg.click('#logo-home'); await pg.wait_for_timeout(1200)
        check(await pg.evaluate('scrollY')==0 and pg.url.rstrip('/')==BASE,'home: logo scrolls to top')
        pg=await b.new_page(viewport={'width':390,'height':800}); await pg.route('**/*',handler); await pg.goto(BASE+'/services/')
        await pg.click('#menu-toggle'); await pg.wait_for_timeout(400)
        await pg.click('#mobile-menu >> text=Documents & insurance claims'); await pg.wait_for_load_state()
        check(pg.url.endswith('/services/documents-insurance/'),'mobile menu lists services and links to detail')
        await b.close()
        # 방문 통계(GA4): 로컬에선 구글로 안 보내고 기록만, 개인정보 미포함, 전환·클릭 이벤트 기록
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg=await b.new_page(viewport={'width':1440,'height':900}); gtm=[]
        async def h2(r):
            u=r.request.url
            if 'googletagmanager' in u or 'google-analytics' in u: gtm.append(u); await r.abort()
            elif EP in u: await r.fulfill(status=200, headers={'Access-Control-Allow-Origin':'*'}, body='{"code":"OK"}')
            elif u.startswith('https://ntfy.sh/'): await r.fulfill(status=200, headers={'Access-Control-Allow-Origin':'*'}, body='{}')
            elif 'localhost' in u: await r.continue_()
            else: await r.abort()
        await pg.route('**/*',h2); await pg.goto(BASE+'/')
        check(await pg.evaluate("window.CAREBRIDGE_GA_ID")=='G-415VN0PMW0','GA4 measurement ID configured')
        check(len(gtm)==0,'analytics not sent from localhost (only live domain)')
        ev=lambda: pg.evaluate("window.dataLayer.filter(a=>a[0]==='event').map(a=>[a[1],a[2]])")
        await pg.evaluate("window.scrollTo(0,document.body.scrollHeight)"); await pg.wait_for_timeout(300)
        check(any(e[0]=='scroll_depth' and e[1]['percent']==100 for e in await ev()),'scroll depth tracked')
        await pg.click('header nav a[href*="#consultation"] >> nth=-1'); await pg.wait_for_timeout(300)
        check(any(e[0]=='cta_click' and e[1]['cta_location']=='header' for e in await ev()),'CTA click tracked with location')
        await pg.fill('#cb-name','Jane Doe'); await pg.fill('#cb-email','jane@example.com'); await pg.fill('#cb-phone','+65 9123 4567'); await pg.fill('#cb-visit','2027-03-05')
        await pg.click('#cb-more summary'); await pg.check('input[value="Surgery"]')
        await pg.click('#form-submit'); await pg.wait_for_timeout(600)
        evs=await ev(); names=[e[0] for e in evs]
        check('form_start' in names and names.count('generate_lead')==1,'form_start + generate_lead (conversion) tracked once')
        lead=[e[1] for e in evs if e[0]=='generate_lead'][0]
        check(lead.get('visit_type')=='Surgery' and lead.get('nhis')=='not_given','conversion records visit type and NHIS choice (%s)'%lead)
        import json as _j2; dump=_j2.dumps(evs)
        check('Jane' not in dump and 'jane@' not in dump and '9123' not in dump,'analytics events contain no personal info')
        await pg.goto(BASE+'/services/'); await pg.hover('#services-menu > a'); await pg.wait_for_timeout(300)
        await pg.evaluate("document.addEventListener('click',e=>e.preventDefault(),{once:true})")
        await pg.click('#services-menu ul a >> nth=0'); await pg.wait_for_timeout(200)
        check(any(e[0]=='service_menu_click' for e in await ev()),'service menu click tracked')
        # 챗봇: 버튼 질문·직접 입력 모두 답하고, 입력한 글은 통계에 안 남김
        for path in ['/','/services/documents-insurance/']:
            await pg.goto(BASE+path); await pg.wait_for_timeout(200)
            check(await pg.is_visible('#cb-chat-open') and not await pg.is_visible('#cb-chat-panel'),f'{path}: chat button shown, panel closed')
        await pg.click('#cb-chat-open'); await pg.wait_for_timeout(200)
        check(await pg.is_visible('#cb-chat-panel'),'chat opens')
        chips=await pg.eval_on_selector_all('[data-chat-chip]','els=>els.length'); check(chips==8,'8 quick questions offered')
        await pg.click('[data-chat-chip="price"]'); await pg.wait_for_timeout(100)
        last=lambda: pg.evaluate("[...document.querySelectorAll('[data-chat-msg=bot]')].pop().textContent")
        check('₩80,000' in await last() and '₩320,000' in await last(),'price question answered')
        await pg.fill('#cb-chat-input','제 건강보험 적용되나요?'); await pg.press('#cb-chat-input','Enter'); await pg.wait_for_timeout(100)
        check('National Health Insurance applied' in await last(),'typed Korean question about insurance answered')
        await pg.fill('#cb-chat-input','Do you speak Vietnamese?'); await pg.press('#cb-chat-input','Enter'); await pg.wait_for_timeout(100)
        check('licensed nurse' in await last(),'typed language question answered')
        await pg.fill('#cb-chat-input','qwerty zzz'); await pg.press('#cb-chat-input','Enter'); await pg.wait_for_timeout(100)
        check('12 hours' in await last() and await pg.eval_on_selector_all('[data-chat-form-link]','e=>e.length')>=1,'unknown question falls back to the request form')
        evs=await ev(); cq=[e[1] for e in evs if e[0]=='chat_question']
        check(any(e[0]=='chat_open' for e in evs) and len(cq)==4 and [c['topic'] for c in cq]==['price','nhis','nurse','unmatched'],'chat open + topics tracked (%s)'%[c['topic'] for c in cq])
        check('건강보험' not in _j2.dumps(evs) and 'qwerty' not in _j2.dumps(evs) and 'Vietnamese' not in _j2.dumps(evs),'typed chat text never sent to analytics')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(100)
        check(not await pg.is_visible('#cb-chat-panel'),'chat closes with Escape')
        await pg.click('#cb-chat-open'); await pg.click('[data-chat-chip="book"]'); await pg.click('[data-chat-form-link] >> nth=-1'); await pg.wait_for_timeout(600)
        check('#consultation' in pg.url,'chat "Request a nurse" goes to the form (%s)'%pg.url.replace(BASE,''))
        txt=await pg.text_content('footer'); check('Google Analytics' in txt and 'does not send what you type' in txt,'footer discloses analytics use and chat privacy')
        await b.close()
    import pathlib
    cn=pathlib.Path(__file__).resolve().parent.parent/'docs'/'CNAME'
    check(cn.exists() and cn.read_text().strip()=='carebridge.seoul.kr','docs/CNAME = carebridge.seoul.kr (survives build)')
    print('\nRESULT:', 'ALL PASS' if not fails else f'{len(fails)} FAIL')
asyncio.run(main())

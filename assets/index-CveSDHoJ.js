(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var e=[{subject:`debit card|bank card|my card|card`,intent:`lost|stolen|missing|freeze|block|lock|misplaced`,answer:`In the demo app, choose Cards → Freeze card. For a lost or stolen card, also select Report lost or stolen.`},{subject:`card|debit card`,intent:`replace|replacement|new card|expired`,answer:`Request a replacement debit card under Cards → Replace card. Standard delivery takes 5 business days.`},{subject:`card|pin`,intent:`pin`,answer:`View or change your debit card PIN under Cards → Manage PIN. Never share your PIN in chat.`},{subject:`card|debit card`,intent:`activate|activation`,answer:`Select Cards → Activate in the demo app and confirm the last four digits.`},{subject:`atm|cash withdrawal|withdraw|take out cash`,intent:`limit|maximum|how much|daily|per day`,answer:`The daily ATM withdrawal limit is EUR 500 per debit card.`},{subject:`atm|cash withdrawal|withdraw`,intent:`fees?|costs?|charges?|free`,answer:`Test Bank charges no fee at its own ATMs. Other ATM operators may charge a fee.`},{subject:`contactless|tap to pay`,intent:`limit|maximum|how much`,answer:`The contactless limit is EUR 50 per payment without a PIN.`},{subject:`transfer|transfers|send money|send|wire|sepa`,intent:`how long|when|arrive|time|take|takes|speed|instant`,answer:`Standard domestic euro transfers take up to 1 business day. Instant transfers usually arrive within seconds.`},{subject:`transfer|transfers|send money|sepa`,intent:`costs?|fees?|free|charges?|how much do you charge`,answer:`Standard domestic euro transfers are free in the app.`},{subject:`transfer|transfers|send|sepa`,intent:`daily|limit|maximum|how much can`,answer:`The daily domestic transfer limit in the app is EUR 10,000.`},{subject:`transfer|transfers|send money`,intent:`schedule|repeat|recurring|standing order`,answer:`Select Payments → Scheduled transfers to set a date and frequency.`},{subject:`iban|account number`,intent:`iban|account number`,answer:`Choose your account and open Account details to see your IBAN and account number.`},{subject:`statement|statements`,intent:`statement|statements`,answer:`Download monthly statements as PDFs under Accounts → Statements.`},{subject:`savings account|savings accounts`,intent:`open|minimum|balance|deposit`,answer:`The minimum opening deposit for a savings account is EUR 100.`},{subject:`savings account|savings accounts`,intent:`fees?|free|costs?|monthly`,answer:`The savings account has no monthly maintenance fee.`},{subject:`account|accounts`,intent:`close|closing|closure`,answer:`To close a standard account, clear any outstanding balance and select Account settings → Close account.`},{subject:`account|accounts`,intent:`overdraft`,answer:`Standard accounts do not include an overdraft.`},{subject:`account|accounts`,intent:`paperwork|documents|identification|id|proof`,answer:`Opening a standard account requires photo ID and proof of address.`},{subject:`account|accounts`,intent:`minimum balance|maintain a balance`,answer:`A standard account has no minimum balance requirement.`},{subject:`password|log in|login|sign in`,intent:`reset|forgot|forgotten|locked|recover|cannot|can't`,answer:`Choose Forgot password on the demo sign-in screen and follow the verification steps.`},{subject:`loan|loans|personal loan|borrow`,intent:`early repayment|repay early|pay off early|pay it off early|pay back early|pay off my loan early`,answer:`Personal loans can be repaid early without a penalty.`},{subject:`loan|loans|personal loan`,intent:`documents|paperwork|identification`,answer:`Personal loan applications require photo ID and proof of income.`},{subject:`mortgage|mortgages|home loan`,intent:`documents|paperwork|identification`,answer:`Mortgage applications require photo ID, proof of income and evidence of the deposit.`},{subject:`apr|apy|aer`,intent:`what does|stand for|meaning|define|what is an|what is the difference`,answer:`APR means annual percentage rate. APY means annual percentage yield. AER means annual equivalent rate.`}],t=[`mortgage`,`deposit`,`account`,`monthly`,`interest`,`borrow`,`repayment`,`personal`,`minimum`,`maximum`,`eligible`,`maintenance`,`opening`,`payment`],n=`zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen`.split(` `),r=`twenty thirty forty fifty sixty seventy eighty ninety`.split(` `);function i(e){let t=e.match(/\b(\d{1,3})\s*(?:years\s*old|y[./\s]?o)\b/)??e.match(/\b(?:aged?|at|i am|i'm|im|he is|she is|son is|daughter is|turned|turning|my age is|age of)\s+(\d{1,3})\b(?!\s*(?:months|years|%|€|[.,]\d))/);return t?Number(t[1]):void 0}function a(e){if(/[$£¥]|\b(usd|gbp|dollars?|pounds?)\b/.test(e))return;let t=e.match(/€\s*(\d+(?:\.\d+)?)\b|\b(\d+(?:\.\d+)?)\s*€|\b(\d{3,})\b(?!\s*(?:%|months|years))/);return t?Number(t[1]??t[2]??t[3]):void 0}function o(e){let t=e.match(/\b(\d+(?:\.\d+)?)\s*(months|years)\b(?! old)/);return t?Number(t[1])*(t[2]===`years`?12:1):void 0}var s={loans:`The minimum age for a personal loan is 18 years.
The maximum personal loan amount is EUR 25,000.
The maximum repayment period is 60 months.
`,mortgage:`The minimum mortgage deposit is 20%.
The maximum mortgage repayment period is 30 years.
`,accounts:`The monthly account fee is EUR 5.
Opening a standard bank account is free.
`};function c(e,t){let n=s[e].split(/\r?\n/).find(e=>e.includes(t));if(!n)throw Error(`Missing document fact: `+t);return{text:n,limit:Number(n.match(/[\d,]+/)?.[0].replaceAll(`,`,``))}}var l=c(`loans`,`minimum age`),u=c(`loans`,`amount`),d=c(`loans`,`period`),f=c(`mortgage`,`deposit`),p=c(`mortgage`,`period`),m=c(`accounts`,`Opening`),h=c(`accounts`,`monthly`),g=e=>`EUR `+e.toLocaleString(`en-US`,{maximumFractionDigits:2}),_={loans:`The loan document covers minimum age, maximum amount and repayment time. Try “Can I borrow €20,000 for 4 years?”`,accounts:`The account document covers opening costs and monthly fees. Try “How much will I pay over 12 months?”`,mortgage:`The mortgage document covers the minimum deposit and longest term. Try “Is 15% down enough?”`};function v(e){if(/\b(property|flat|apartment|house|home buyer|homebuyer|housing finance)\b/.test(e))return`mortgage`;if(/\b(borrower|borrowing power|personal finance|unsecured credit|pay back money)\b/.test(e))return`loans`;if(/\b(bank charges|maintenance charges?|current a\/c|banking costs?|checking|acct)\b/.test(e))return`accounts`;if(/\b(mortgage|home loan|housing loan|house loan|home financing|home purchase|property purchase|buy(?:ing)? (?:my |a |an )?(?:first )?(?:house|home|flat|apartment|property))\b/.test(e))return`mortgage`;if(/\b(loan|borrow|borrowing|personal credit|personal financing|lending|lend|financing|borrowing limit)\b/.test(e))return`loans`;if(/\b(account|acct|banking plan|checking|current a\/c|banking fees?)\b/.test(e))return`accounts`;if(/\b(deposit|down ?payment|money down|put down|up ?front|cash down)\b|%\s*down\b/.test(e))return`mortgage`;if(/\b(maintenance|monthly|monthly service|bank) (fee|fees|charge|charges|cost)\b/.test(e))return`accounts`;if(/\b(repayment|repay|pay back)\b/.test(e)&&/\b(personal|money)\b/.test(e))return`loans`}function y(e,t){let n=t?p:d,r=o(e);return r===void 0?n.text:r?(r>n.limit*(t?12:1)?`That term exceeds the limit. `:`That term is within the limit. `)+n.text:`Please specify a positive repayment period.`}function b(e){return/\b(repay\w*|pay (?:it )?back|pay off|how long|how many (years|months)|terms?|duration|period|tenure|longest|spread|installments?|instalments?)\b/.test(e)||o(e)!==void 0}var x=/\b(credit score|salary|penalty|income|insurance|balance|late fee|overdraft|withdrawal|transfer|annual|yearly|closing|waive\w*|business|auto|car|student|maximum age|oldest|maximum deposit|early repayment|documents required|paperwork|id required|processing time|how fast|approval time|how soon|online|residen\w*|employment|job|collateral|guarantor|credit card|debit card|atm|tax|joint|savings account|minimum loan amount|minimum amount|minimum term)\b/,S=/\b(interest|rates?|apr|apy|aer|yield|borrowing costs?|monthly payments?|monthly repayments?|monthly instalments?|monthly installments?)\b/,C=/\b(tell me about|overview|summarize|summary|what (?:do you|can you) (?:tell|offer|know)|details|information about|what are the rules)\b/,w=e.map(({subject:e,intent:t,answer:n})=>({subject:RegExp(`\\b(`+e+`)\\b`),intent:RegExp(`\\b(`+t+`)\\b`),answer:n}));function T(e,c){let T=e.toLowerCase().replace(/’/g,`'`).replace(/[-_]/g,` `).replace(/\b(a|one) (hundred|thousand|million)\b/g,`1 $2`).replace(/\b(home|housing|house) loans?\b/g,`mortgage`).replace(/\b(accounts|mortgages|loans)\b/g,e=>e.slice(0,-1)).replace(/\b(a|one) year\b/g,`1 year`).replace(/\b(annually|yearly|per year|each year|every year)\b/g,`over 12 months`).replace(/\bquarterly\b/g,`over 3 months`).replace(/\b[a-z]+\b/g,e=>{let i=n.indexOf(e);if(i>=0)return String(i);let a=r.indexOf(e);return a>=0?String((a+2)*10):function(e){if(e.length<5||e.length>12||t.includes(e))return e;for(let n of t){if(Math.abs(e.length-n.length)>1)continue;let t=0;for(;t<e.length&&e[t]===n[t];)t++;let r=e.slice(t),i=n.slice(t);if(r.slice(1)===i||i.slice(1)===r||r.slice(1)===i.slice(1)||r[0]===i[1]&&r[1]===i[0]&&r.slice(2)===i.slice(2))return n}return e}(e)}).replace(/\b([2-9])0\s+([1-9])\b/g,`$1$2`).replace(/(\d)[, .](?=\d{3}\b)/g,`$1`).replace(/\b(\d) hundred(?: (?:and )?(\d{1,2})\b)?/g,(e,t,n)=>String(Number(t)*100+Number(n||0))).replace(/\b(\d+(?:\.\d+)?)\s*(k|grand|thousand|million)\b(?: (?:and )?(\d{1,3})\b(?!\s*(?:years|months|%|yo)))?/g,(e,t,n,r)=>String(Math.round(Number(t)*(n===`million`?1e6:1e3))+Number(r||0))).replace(/\b(?:euros?|eur)(?=\b|\d)/g,`€`).replace(/\s*(?:per cent|percent)\b/g,`%`).replace(/(\d)(yrs?|years?|mos?|mths?|months?)\b/g,`$1 $2`).replace(/\b(?:yrs?|years?)\b/g,`years`).replace(/\b(?:mos?|mths?|months?)\b/g,`months`).replace(/\b(i am|i'm|im|aged?) (\d{1,3}) years\b(?! old)/g,`$1 $2 years old`).replace(/\b(?:laon|loans)\b/g,`loan`).replace(/\s+/g,` `).trim();if(/\b(personal loan|loan)\b/.test(T)&&/\bmortgage\b/.test(T)&&b(T)&&!S.test(T)&&/\b(compare|vs|versus|longer|both)\b/.test(T))return{answer:`Personal loan — `+d.text+`
Mortgage — `+p.text,topic:void 0,source:`loans.txt, mortgage.txt`,hint:``};let E=T.split(/\s*(?:[?;]+|,\s+(?=(?:the )?(?:interest|apr|rates?|mortgage|account|what|how)\b)|\band\b|\bplus\b)\s*/).filter(Boolean),D=[];for(let e of E){let t=D.at(-1);t&&!S.test(t)&&!S.test(e)&&(!v(t)&&!w.some(e=>e.subject.test(t))&&!c||!v(e)&&!w.some(t=>t.subject.test(e))&&!/^(what|how|is|do|can|are)\b/.test(e))?D[D.length-1]+=` and `+e:D.push(e)}let O=c??v(T),k=(D.length?D:[T]).map(e=>{let t=function(e,t){if(/^(?:(?:(?:what(?: is|'s)|what about|tell me) (?:the )?)?min(?:imum)? age(?: requirement)?|how old (?:do i (?:have|need) to|must i) be)(?: please)?[.!]*$/.test(e)&&!t)return{answer:l.text+` The documents do not specify a minimum age for other banking products.`,source:`loans.txt`,topic:`loans`,hint:``};let n=v(e),r=/^(and|but|what about|how about|what if|can i|how (much|long|old)|is it|what does it|what is the|what's the|does it|i am|i'm|\d+|€)\b/.test(e),c=n??(r||S.test(e)||b(e)||a(e)!==void 0||/\b(limit|maximum|minimum|fees?|age)\b/.test(e)?t:void 0),T=c?c+`.txt`:null,E=c?_[c]:`Try asking about personal loan limits, a mortgage down payment or bank account fees.`,D={answer:`Insufficient information.`,source:T,topic:c,hint:E};if(/^(hi|hello|hey|help|what can (i ask|you do))[\s!?.]*$/.test(e))return{...D,answer:`I can check loan limits, calculate mortgage deposits and account costs, or explain cards, ATM limits, transfers, savings and statements.`};let O=w.filter(t=>t.subject.test(e)&&t.intent.test(e));if(!(/\b(apr|apy|aer)\b/.test(e)&&O.some(e=>e.answer.startsWith(`APR means`)))&&(S.test(e)||/\b(emi|amortization|fixed or variable|monthly payment|how much (?:will|would) i repay)\b/.test(e)))return{...D,hint:`The fictional bank publishes no interest rates or APRs. I can’t quote a rate or calculate monthly repayments. `+E};if(O.length&&!/\b(credit card|international|overseas|foreign|car loan|student loan|business)\b/.test(e))return{answer:O.map(e=>e.answer).join(`
`),source:`services.json`,topic:n,hint:``};if(!c||x.test(e)||/[$£¥]|\b(usd|gbp|dollars?|pounds?|minimum personal loan amount|smallest loan|minimum repayment|shortest|how to apply|how do i apply|how do i open|how can i open|opening hours|branch|bank statement|passport|million)\b/.test(e)||/\b(how long|how many days|how much time)\b/.test(e)&&/\b(approval|approved|process|processing|applications?|receive|get|wait|decision|opening)\b/.test(e)&&!/\b(repay|pay back)\b/.test(e)||c===`mortgage`&&(i(e)!==void 0||/\b(age|how old|youngest)\b/.test(e))||c===`accounts`&&(i(e)!==void 0||/\b(deposit|age|how old)\b/.test(e))||c===`loans`&&/\b(deposit|fees?|charges?|costs?)\b/.test(e))return D;let k=c===`loans`?function(e){let t=[],n=i(e),r=a(e),o=n!==void 0||/\b(age|old enough|how old|youngest|underage|minors?|under 18|years old|adult|eligible|qualify|eligibility)\b/.test(e),s=b(e),c=r!==void 0||/\b(amount|how much|how big|how large|how high|largest|biggest|most|ceiling|cap|size|upper limit)\b/.test(e)||!o&&!s&&/\b(maximum|max|limit)\b/.test(e);return o&&t.push(n===void 0||!/\b(can|could|eligible|allowed|qualify|apply|old enough|possible|able|approved|get|take|want|need)\b/.test(e)?l.text:n<l.limit?`No. `+l.text:/\b(he|she|daughter|son|person|someone|they)\b/.test(e)||/\ban? \d+ years old\b/.test(e)?`A person aged `+n+` meets the minimum age requirement. `+l.text+` Approval is not guaranteed.`:`At `+n+`, you meet the minimum age of `+l.limit+` for a personal loan. The document doesn’t say whether the loan would be approved.`),c&&!/\b(minimum|min|smallest|least) (amount|loan size|loan amount)\b/.test(e)&&(r&&r>u.limit?t.push(g(r)+` exceeds the limit by `+g(r-u.limit)+`. `+u.text):r?t.push(g(r)+` is within the `+g(u.limit)+` limit. Approval is not guaranteed.`):t.push(u.text)),s&&t.push(y(e,!1)),!t.length&&/\b(get|apply|take|need|want|available|requirements|conditions|rules|criteria|offer|can i borrow|can you lend)\b/.test(e)&&t.push(l.text,u.text,d.text,`The document doesn’t say whether the loan would be approved.`),t}(e):c===`mortgage`?function(e){let t=[],n=e.match(/(\d+(?:\.\d+)?)\s*%/),r=a(e);if(/\b(deposit|down ?payment|down|up ?front|initial payment|cash|need to save|savings needed|own money|save up|contribution)\b/.test(e)||n||r&&/\b(house|home|property|flat|apartment)\b/.test(e)){if(n){let e=Number(n[1]);t.push((e<f.limit?`That falls short by `+Number((f.limit-e).toFixed(2))+` percentage points. `:`That meets the minimum. `)+f.text)}else t.push(f.text);r&&/\b(price|costs?|worth|valued|buy|buying|priced)\b|€?\s*\d+ ?€? (house|home|flat|property|apartment)\b/.test(e)&&!/\b(saved|savings|have|put down €?\s*\d+|loan amount)\b/.test(e)&&t.push(`For a property priced at `+g(r)+`, that works out to `+g(r*f.limit/100)+`.`)}return b(e)&&t.push(y(e,!0)),!t.length&&/\b(requirements|conditions|rules|criteria|qualify|eligible)\b/.test(e)&&t.push(f.text,p.text,`The document doesn’t list all approval criteria.`),t}(e):function(e){let t=[],n=/\b(open|opening|create|creating|set up|setup|start|sign up|register|join|new)\b/.test(e),r=/\b(monthly|months|years|maintenance|recurring|keep|keeping|running|ongoing|maintain|service)\b/.test(e);if((n||!r&&/\bfree\b/.test(e))&&t.push(m.text),r||!n&&/\b(fees?|costs?|charges?|charged|charging|pricing|price|pay|paid|free|how much|expensive)\b/.test(e)){t.push(h.text);let n=o(e);n&&Number.isInteger(n)&&n<=1200&&t.push(`At that rate, `+n+` months would cost `+g(n*h.limit)+`.`)}return t}(e);return!k.length&&(C.test(e)||/^(personal loan|loan|mortgage|(?:bank )?account)\??$/.test(e))&&k.push(...s[c].trim().split(/\r?\n/)),k.length?{answer:k.join(`
`),source:T,topic:c,hint:``}:D}(e,O);return O=t.topic,t}),A=(e,t)=>[...new Set(e.filter(Boolean))].join(t);return{answer:A(k.map(e=>e.answer),`
`),source:A(k.map(e=>e.source),`, `)||null,hint:A(k.map(e=>e.hint),`
`),topic:O}}var E=document.querySelector(`.celebration`);E.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 230" preserveAspectRatio="xMidYMax meet">
<style>
.celebration .dance {animation: sway 1.6s ease-in-out infinite;transform-origin:0 127px}
.celebration .kick {animation: step 1.6s ease-in-out infinite;transform-origin:0 126px}
.celebration .wave {animation: wave .8s ease-in-out infinite alternate;transform-origin:17px 83px}
.celebration .partner * {animation-delay:-.8s}
.celebration .wag {animation: wag .28s ease-in-out infinite alternate;transform-origin:-20px -20px}
.celebration .pup {animation: nod .8s ease-in-out infinite alternate;transform-origin:0 -28px}
.celebration .spark {animation: glint 1.6s ease-in-out infinite alternate}
@keyframes sway {0%,100%{transform:rotate(-8deg)}25%,75%{transform:translateY(4px)}50%{transform:rotate(8deg)}}
@keyframes step {0%,55%,100%{transform:rotate(0)}75%{transform:rotate(-27deg) translateY(-4px)}}
@keyframes wave {from{transform:rotate(-16deg)}to{transform:rotate(16deg)}}
@keyframes wag {from{transform:rotate(-24deg)}to{transform:rotate(25deg)}}
@keyframes nod {from{transform:rotate(-6deg)}to{transform:rotate(8deg) translateY(-3px)}}
@keyframes glint {from{opacity:.3;transform:translateY(5px)}to{opacity:1;transform:translateY(-5px)}}
</style>
<defs>
  <linearGradient id="silk" x2="1" y2=".3"><stop stop-color="#f17546"/><stop offset=".55" stop-color="#ffac59"/><stop offset="1" stop-color="#e76039"/></linearGradient>
  <path id="shine" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10" fill="#ffe59a"/>
  <g id="coin">
    <circle r="10" fill="#e99f35"/><circle cy="-2" r="9" fill="#ffdb6f" stroke="#ffeeb2" stroke-width="1.5"/>
    <path d="M1 -8V4M4 -5C-3 -9 -6 -2 0 -2S3 5 -4 1" stroke="#c27f22" fill="none" stroke-width="1.6"/>
  </g>
  <g id="smile" fill="none" stroke="#39212a" stroke-width="2.3" stroke-linecap="round">
    <path d="M-11 0q3 -5 6 0M5 0q3 -5 6 0"/>
    <path d="M-6 6Q0 18 7 5Q0 8 -6 6" fill="white" stroke-width="1.2"/>
  </g>
  <g id="bill" transform="rotate(-8)">
    <path d="M-26 -10Q-13 -6 0 -10T26 -10V10Q13 6 0 10T-26 10Z" fill="#9be8ad" stroke="#125740" stroke-width="1.6"/>
    <path d="M-22 -6Q-11 -3 0 -6T22 -6V6Q11 3 0 6T-22 6Z" fill="none" stroke="#309765"/>
    <circle r="7" fill="#23865a"/><path d="M0 -5V5M3 -3C-3 -6 -4 0 0 0S3 6 -3 3" fill="none" stroke="#e2ffbc" stroke-width="1.4"/>
    <circle cx="-16" cy="1" r="2" fill="#309765"/><circle cx="16" cy="-1" r="2" fill="#309765"/>
  </g>
  <g id="dog">
    <path class="wag" d="M-18 -20Q-43 -17 -42 -43Q-31 -28 -18 -33" fill="currentColor"/>
    <path d="M-24 -2L-25 -22Q-27 -39 -9 -39H9Q24 -35 20 -17L18 -2Z" fill="currentColor"/>
    <path d="M-10 -29Q0 -35 11 -28L8 -3H-7Z" fill="#fff3d3"/>
    <path d="M-18 -3h6M0 -3h5M14 -3h5" stroke="#fff4d9" stroke-width="7" stroke-linecap="round"/>
    <path d="M-13 -28H16" stroke="#db5141" stroke-width="6"/><circle cy="-24" r="4" fill="#ffdb71"/>
    <g class="pup">
      <path d="M-19 -50Q-12 -69 8 -64Q23 -63 23 -43Q22 -28 0 -28T-19 -50" fill="currentColor"/>
      <path d="M-17 -59Q-32 -61 -30 -36Q-25 -25 -15 -45ZM16 -60Q32 -59 31 -38Q27 -25 17 -44Z" fill="var(--ear)"/>
      <path d="M-5 -62Q0 -66 5 -62L5 -47Q23 -37 6 -30H-6Q-21 -37 -5 -47Z" fill="#fff2d6"/>
      <g fill="#24202a"><circle cx="-10" cy="-49" r="3"/><circle cx="10" cy="-49" r="3"/><path d="M-5 -43Q0 -46 5 -43Q4 -36 0 -37Q-4 -37 -5 -43"/></g>
      <use href="#bill" y="-30"/>
      <path d="M-7 -36Q-3 -32 0 -37Q3 -32 7 -36" stroke="#39212a" stroke-width="1.6" fill="none"/>
    </g>
  </g>
</defs>
<ellipse cx="208" cy="207" rx="197" ry="15" fill="#092f2b" opacity=".6"/>
<path d="M40 190A170 170 0 0 1 380 190" fill="#6cc9a5" opacity=".13"/>
<g class="spark">
  <use href="#shine" x="48" y="98"/><use href="#shine" x="217" y="48"/><use href="#shine" x="364" y="116"/>
  <use href="#coin" x="58" y="53"/><use href="#coin" x="203" y="151"/><use href="#coin" x="351" y="65"/>
  <path d="M90 105l7 7M180 31l4 -8M320 99l5 -9M230 119l-5 8" stroke="#ffa466" stroke-width="5"/>
</g>
<g class="spark" style="animation-delay:-1.6s">
  <use href="#shine" x="88" y="29"/><use href="#shine" x="315" y="37"/><use href="#shine" x="181" y="119"/>
  <path d="M31 130l-6 6M383 88l5 8M249 36l-4 -8M194 185l-7 5" stroke="#86dfba" stroke-width="5"/>
</g>
<!-- Evening suit and gold watch -->
<g transform="translate(137 0)">
  <g stroke-linecap="round" fill="none">
    <path d="M-9 124L-20 162L-14 195" stroke="#152439" stroke-width="17"/>
    <path d="M-15 196l-12 5h16" stroke="#101c2a" stroke-width="9"/>
    <g class="kick">
      <path d="M9 123L23 157L34 192" stroke="#243754" stroke-width="17"/>
      <path d="M34 195l14 3H32" stroke="#101c2a" stroke-width="9"/>
    </g>
  </g>
  <g class="dance">
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-16 84L-45 99L-60 70" stroke="#253954" stroke-width="15"/>
      <path d="M-60 70l-3 -7" stroke="#fff1d2" stroke-width="12"/>
      <path d="M-64 61l-1 -7m0 7l5 -5" stroke="#ffbb86" stroke-width="9"/>
      <g class="wave">
        <path d="M16 84L40 95L53 64" stroke="#253954" stroke-width="15"/>
        <path d="M53 65l3 -10" stroke="#ffbb86" stroke-width="12"/>
        <path d="M56 54l2 -9" stroke="#ffbb86" stroke-width="5"/>
        <path d="M47 64l12 4" stroke="#ffda66" stroke-width="6"/>
      </g>
    </g>
    <path d="M-26 137L-22 80Q0 64 22 80L28 137L5 134L0 125L-4 136Z" fill="#293d59"/>
    <path d="M-14 74L0 115L14 74" fill="#fff6da"/>
    <path d="M-15 75L-21 92L-13 91L0 116L-8 74M15 75L21 92L13 91L0 116L8 74" fill="#121e32"/>
    <path d="M-9 76L9 84V75L-9 84Z" fill="#ffcf50"/>
    <path d="M10 100l6 -6 5 5" fill="#ffbf52"/>
    <circle cy="118" r="2" fill="#ffdb68"/>
    <g transform="translate(0 53) rotate(9)">
      <rect x="-18" y="-19" width="36" height="40" rx="16" fill="#ffba84"/>
      <path d="M-17 1Q-32 -27 -7 -25Q12 -23 20 -31Q28 -10 8 -10H-9Z" fill="#1c2335"/>
      <use href="#smile"/>
    </g>
  </g>
</g>
<!-- Satin dress, pearls and earrings -->
<g transform="translate(273 0)" class="partner">
  <g fill="none" stroke-linecap="round">
    <path d="M-8 134L-17 164L-20 194" stroke="#ad5941" stroke-width="12"/>
    <path d="M-20 196l-11 5h14" stroke="#ffd476" stroke-width="7"/>
    <g class="kick">
      <path d="M7 138L21 162L32 190" stroke="#cc7851" stroke-width="12"/>
      <path d="M32 193l12 4H31" stroke="#ffd476" stroke-width="7"/>
    </g>
  </g>
  <g class="dance">
    <g fill="#251c30"><circle cy="57" r="26"/><circle cx="-16" cy="44" r="14"/><circle cx="15" cy="39" r="16"/><circle cx="-1" cy="32" r="15"/></g>
    <g fill="none" stroke="#cb7951" stroke-width="11" stroke-linecap="round" stroke-linejoin="round">
      <path d="M-12 83L-37 74L-47 46"/>
      <path d="M-47 46l-5 -10" stroke-width="5"/>
      <path d="M-50 56l10 -4" stroke="#ffdc70" stroke-width="5"/>
      <g class="wave">
        <path d="M14 85L38 110L62 92"/>
        <path d="M62 92l8 -3" stroke-width="5"/>
        <path d="M51 94l7 9" stroke="#ffdc70" stroke-width="5"/>
      </g>
    </g>
    <path d="M-15 80Q0 71 15 80L10 106L-11 106Z" fill="#cb7951"/>
    <path d="M-17 83L0 95L15 79L12 109Q18 129 47 143Q5 168 -45 146Q-20 129 -12 108Z" fill="url(#silk)"/>
    <path d="M-12 109H12" stroke="#ffdf73" stroke-width="6"/>
    <path d="M-10 115L-22 149L-9 152M8 116L13 152L25 149" fill="#cf5038" opacity=".6"/>
    <path d="M-11 79Q0 95 11 79" fill="none" stroke="#fff5c9" stroke-width="4" stroke-dasharray="3 1"/>
    <g transform="translate(0 56) rotate(-8)">
      <circle r="18" fill="#d9875c"/>
      <path d="M-18 -3Q-7 -4 0 -15Q7 -4 18 -6Q13 -21 -3 -20T-18 -3" fill="#251c30"/>
      <use href="#smile"/>
      <path d="M-19 4v9M19 4v9" stroke="#ffe28a" stroke-width="5" stroke-linecap="round"/>
    </g>
  </g>
</g>
<use href="#dog" transform="translate(61 211)" color="#f0ad54" style="--ear:#af592d"/>
<use href="#dog" transform="translate(353 211) scale(-1 1)" color="#f9e4b7" style="--ear:#623829"/>
</svg>
`;var D=document.querySelector(`.motion`);function O(e){E.classList.toggle(`paused`,e),D.setAttribute(`aria-label`,e?`Play animation`:`Pause animation`),D.textContent=e?`▶`:`Ⅱ`}var k=matchMedia(`(prefers-reduced-motion: reduce)`);O(k.matches),k.addEventListener(`change`,e=>O(e.matches)),D.onclick=()=>O(!E.classList.contains(`paused`));var A=document.querySelector(`form`),j=document.querySelector(`textarea`),M=document.querySelector(`button[type=submit]`),N=document.querySelector(`#count`),P=document.querySelector(`[data-testid=answer]`),F=document.querySelector(`[data-testid=source]`),I=document.querySelector(`[data-testid=loading]`),L=document.querySelector(`[data-testid=error]`),R=P.textContent,z=document.querySelector(`#example-question`),B,V,H=document.createElement(`p`);function U(){M.disabled=!!B||!j.value.trim(),j.readOnly=!!B,I.hidden=!B,N.textContent=j.value.length+` / 1000`}function W(){z.hidden=!0,H.hidden=!0,F.hidden=L.hidden=P.hidden=!0,F.textContent=L.textContent=P.textContent=``}H.className=`hint`,H.hidden=!0,P.after(H),function(e,t){document.querySelector(`.badge`).textContent=`Portfolio demo`;let n=document.createElement(`div`);function r(){n.querySelector(`[aria-pressed="true"]`)?.setAttribute(`aria-pressed`,`false`)}n.className=`examples`,t.addEventListener(`input`,r),e.addEventListener(`reset`,r);for(let[r,i]of[[`Loan age`,`I’m 44. Can I borrow €20,000 for 4 years?`],[`Mortgage deposit`,`What deposit would I need on a €250,000 house?`],[`Account fee`,`Is it free to open an account and what does it cost per month?`],[`Unknown rate`,`What is the personal loan interest rate?`],[`Lost card`,`I lost my debit card. How can I freeze it?`],[`Transfers`,`How long does a domestic transfer take?`]]){let a=document.createElement(`button`);a.type=`button`,a.textContent=r,a.setAttribute(`aria-pressed`,`false`),a.onclick=()=>{t.value=i,t.dispatchEvent(new Event(`input`)),a.setAttribute(`aria-pressed`,`true`),e.requestSubmit()},n.append(a)}t.after(n);let i=document.createElement(`p`);i.className=`demo-note`,i.textContent=`This demo answers in your browser using fictional banking rules. It cannot access accounts or perform transactions. `;let a=document.createElement(`a`);a.href=`https://github.com/QAFerenc/AI-RAG-Fullstack-Testing`,a.textContent=`View code and tests on GitHub`,i.append(a),document.querySelector(`main`).after(i)}(A,j),j.addEventListener(`input`,U),A.addEventListener(`reset`,()=>{V=void 0,B?.abort(),B=void 0,j.value=``,W(),P.classList.add(`empty`),P.textContent=R,P.hidden=!1,U(),j.focus()}),A.addEventListener(`submit`,async e=>{if(e.preventDefault(),M.disabled)return;let t=new AbortController;B=t,W(),U();let n=setTimeout(()=>t.abort(),3e4);try{let e=T(j.value.trim(),V);if(B!==t)return;V=e.topic,H.textContent=e.hint,H.hidden=!e.hint,P.classList.remove(`empty`),P.textContent=e.answer,P.hidden=!1,F.textContent=e.source?`Source: `+e.source:``,F.hidden=!e.source}catch{if(B!==t)return;L.textContent=`The banking assistant is unavailable. Please try again.`,L.hidden=!1}finally{clearTimeout(n),B===t&&(B=void 0,U())}});var G=T(j.placeholder);z.textContent=j.placeholder,P.textContent=G.answer,F.textContent=`Source: `+G.source,F.hidden=!1,U();
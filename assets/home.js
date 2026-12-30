
(function(){
  "use strict";
  document.getElementById("year").textContent = new Date().getFullYear();

  /* ---------- Hero count-up: 90, +7/+9 at a time, ~6.5s to 450+ ---------- */
  var familiesBadge = document.getElementById("familiesBadge");
  var familiesCount = document.getElementById("familiesCount");
  if (familiesBadge && familiesCount &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    var familiesValue = 90;
    var familiesStep = 0;
    /* Alternating +7/+9 over 46 ticks carries 90 past 450; the final
       tick displays "450+" rather than the overshoot. */
    var familiesTotalSteps = 46;
    familiesCount.textContent = familiesValue;
    var tickFamilies = function(){
      familiesStep += 1;
      familiesValue += (familiesStep % 2 === 1) ? 7 : 9;
      if (familiesValue >= 450) {
        familiesCount.textContent = "450+";
        familiesBadge.classList.add("is-done");
        return;
      }
      familiesCount.textContent = familiesValue;
      scheduleFamilies();
    };
    var scheduleFamilies = function(){
      /* Ticks ease from 200ms apart down to 80ms, so the count gently
         gathers speed; 46 ticks average 140ms, about 6.4 seconds total. */
      var progress = familiesStep / (familiesTotalSteps - 1);
      var delay = Math.round(200 - 120 * progress);
      window.setTimeout(tickFamilies, delay);
    };
    var startFamilies = function(){ window.setTimeout(scheduleFamilies, 250); };
    if ("IntersectionObserver" in window) {
      var familiesObserver = new IntersectionObserver(function(entries){
        if (entries[0].isIntersecting) {
          familiesObserver.disconnect();
          startFamilies();
        }
      }, { threshold: 0.4 });
      familiesObserver.observe(familiesBadge);
    } else {
      startFamilies();
    }
  }

  /* ---------- Calculator ---------- */
  var priceRange = document.getElementById("priceRange"), priceNum = document.getElementById("priceNum");
  var downRange = document.getElementById("downRange"), downNum = document.getElementById("downNum");
  var rateRange = document.getElementById("rateRange"), rateNum = document.getElementById("rateNum");
  var termYears = 30;
  var money = function(n){ return "$" + Math.round(n).toLocaleString("en-US"); };
  var parseNum = function(s){ var n = parseFloat(String(s).replace(/[^0-9.]/g, "")); return isNaN(n) ? 0 : n; };

  /* ---------- Power calculator (MBS Live embed) ----------
     The embed URL accepts the scenario as query parameters, so the quick
     estimator's price / down payment / rate / term carry into the full
     tool, with the start date set to the current month. Taxes, insurance,
     and HOA keep the defaults from Jason's embed link. The frame itself
     is only (re)loaded when the reader heads to it — never on every
     slider move. */
  var powerFrame = document.getElementById("powerFrame");
  var powerOpen = document.getElementById("powerOpen");
  var powerLink = document.getElementById("powerLink");
  var powerSection = document.getElementById("power-calculator");
  var powerSyncedUrl = "";
  function powerUrl(){
    var price = parseFloat(priceRange.value);
    var down = Math.min(parseFloat(downRange.value), price);
    var loan = Math.max(price - down, 0);
    var dpp = price > 0 ? (down / price * 100) : 0;
    var now = new Date();
    return "https://housingbrief.com/mortgage-calculator/6481d69c0d7da9d7b1a9f010?l=True&lp=0&lt=0"
      + "&hp=" + Math.round(price)
      + "&i_dpa=" + Math.round(down)
      + "&i_dpp=" + dpp.toFixed(2)
      + "&la=" + Math.round(loan)
      + "&ir=" + parseFloat(rateRange.value).toFixed(3)
      + "&y=" + termYears
      + "&sm=" + (now.getMonth() + 1) + "&sy=" + now.getFullYear()
      + "&ffr=&pr=0.00000&i=1%2c400.00&t=10000&hoa=150&ioy=0"
      + "&ActiveCobrandPartnerId=&ActiveMarketingMessageId=&fuc=false&ro=false&share-flipcobrand=false";
  }
  var powerLoading = document.querySelector(".power-loading");
  if (powerFrame && powerLoading){
    powerFrame.addEventListener("load", function(){ powerLoading.style.display = "none"; });
  }
  function refreshPowerOpen(){ if (powerOpen) powerOpen.href = powerUrl(); }
  function syncPowerFrame(){
    var url = powerUrl();
    if (powerFrame && url !== powerSyncedUrl){
      powerSyncedUrl = url;
      if (powerLoading) powerLoading.style.display = "";
      powerFrame.src = url;
    }
  }

  function calc(){
    var price = parseFloat(priceRange.value);
    var down = Math.min(parseFloat(downRange.value), price);
    var rate = parseFloat(rateRange.value) / 100;
    var n = termYears * 12;
    var loan = Math.max(price - down, 0);
    var r = rate / 12;
    var monthly = loan === 0 ? 0 : (r === 0 ? loan / n : loan * r / (1 - Math.pow(1 + r, -n)));
    document.getElementById("outMonthly").textContent = money(monthly);
    document.getElementById("outLoan").textContent = money(loan);
    document.getElementById("outDown").textContent = price > 0 ? (down / price * 100).toFixed(1) + "%" : "—";
    document.getElementById("outInterest").textContent = money(monthly * n - loan);
    document.getElementById("outPayments").textContent = n;
    document.getElementById("outTotal").textContent = money(monthly * n);
    refreshPowerOpen();
  }
  function syncFromRange(){
    priceNum.value = Number(priceRange.value).toLocaleString("en-US");
    downNum.value = Number(downRange.value).toLocaleString("en-US");
    rateNum.value = Number(rateRange.value).toFixed(3);
    calc();
  }
  [priceRange, downRange, rateRange].forEach(function(el){ el.addEventListener("input", syncFromRange); });
  priceNum.addEventListener("change", function(){
    var v = Math.min(Math.max(parseNum(priceNum.value), 0), 5000000);
    priceRange.value = Math.min(Math.max(v, 100000), 1500000);
    priceNum.value = v.toLocaleString("en-US"); calc();
  });
  downNum.addEventListener("change", function(){
    var v = Math.max(parseNum(downNum.value), 0);
    downRange.value = Math.min(v, 600000);
    downNum.value = v.toLocaleString("en-US"); calc();
  });
  rateNum.addEventListener("change", function(){
    var v = Math.min(Math.max(parseNum(rateNum.value), 0), 25);
    rateRange.value = Math.min(Math.max(v, 3), 11);
    rateNum.value = v.toFixed(3); calc();
  });
  document.querySelectorAll(".term-btn").forEach(function(btn){
    btn.addEventListener("click", function(){
      document.querySelectorAll(".term-btn").forEach(function(b){ b.setAttribute("aria-pressed", "false"); });
      btn.setAttribute("aria-pressed", "true");
      termYears = parseInt(btn.getAttribute("data-years"), 10);
      calc();
    });
  });
  syncFromRange();

  /* ---------- Power calculator: collapsible, hidden by default ----------
     The toggle button opens it and collapses it again on re-click; a
     hide button at the foot of the tool does the same without making
     the reader scroll back up. Opening carries the quick estimator's
     scenario into the embed (syncPowerFrame only reloads the frame
     when that scenario actually changed, so closing and reopening
     preserves anything typed into the tool itself). The footer link
     and a #power-calculator deep link open it too, rather than
     anchoring to a hidden section. */
  var powerHide = document.getElementById("powerHide");
  var powerFooterLink = document.getElementById("powerFooterLink");
  function setPowerOpen(open){
    if (!powerSection || !powerLink) return;
    powerSection.hidden = !open;
    powerSection.classList.toggle("is-open", open);
    powerLink.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) syncPowerFrame();
  }
  function powerIsOpen(){ return powerSection && !powerSection.hidden; }
  if (powerLink) powerLink.addEventListener("click", function(){
    setPowerOpen(!powerIsOpen());
  });
  if (powerHide) powerHide.addEventListener("click", function(){
    setPowerOpen(false);
    if (powerLink){
      var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      powerLink.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
      powerLink.focus({ preventScroll: true });
    }
  });
  if (powerFooterLink) powerFooterLink.addEventListener("click", function(){
    /* Open synchronously so the anchor jump that follows lands on the
       now-visible section instead of a hidden one. */
    setPowerOpen(true);
  });
  function openPowerFromHash(){
    if (window.location.hash === "#power-calculator" && !powerIsOpen()){
      setPowerOpen(true);
      powerSection.scrollIntoView();
    }
  }
  window.addEventListener("hashchange", openPowerFromHash);
  openPowerFromHash();

  /* ---------- Blog library (72 real posts from jasonlends.com) ---------- */
  var POSTS = [
    ["2026-12-30", "va-loans-in-illinois-dispelling-the-4-myths-that-keep-veterans-and-listing-agents-from-using-this-benefit", "VA Loans in Illinois: Dispelling the 4 Myths That Keep Veterans (and Listing Agents) From Using This Benefit"],
    ["2026-12-28", "7-rates-are-back-2-1-buydowns-vs-permanent-points-and-why-arms-arent-what-they-used-to-be", "7%+ Rates Are Back: 2-1 Buydowns vs. Permanent Points (and Why ARMs Aren't What They Used to Be)"],
    ["2026-12-24", "buying-and-selling-at-the-same-time-without-carrying-two-mortgages-longer-than-needed", "Buying and Selling at the Same Time Without Carrying Two Mortgages Longer Than Needed"],
    ["2026-12-21", "rent-vs-buy-in-chicago-for-2027-when-waiting-costs-more-and-when-renting-actually-wins", "Rent vs. Buy in Chicago for 2027: When Waiting Costs More—and When Renting Actually Wins"],
    ["2026-12-17", "mortgage-rate-lock-strategy-101-when-to-lock-float-or-use-a-float-down", "Mortgage Rate Lock Strategy 101: When to Lock, Float, or Use a Float-Down"],
    ["2026-12-14", "2027-loan-limits-are-here-what-the-jump-to-855400-and-new-fha-limits-means-for-illinois-homebuyers", "2027 Loan Limits Are Here: What the Jump to $855,400 (and New FHA Limits) Means for Illinois Homebuyers"],
    ["2026-12-13", "2027-chicagoland-real-estate-mortgage-market-outlook", "2027 Chicagoland Real Estate & Mortgage Market Outlook"],
    ["2026-10-15", "can-i-finance-my-buyers-agent-commission", "Can I Finance My Buyer's Agent Commission?"],
    ["2026-05-15", "self-employed-and-house-hunting-your-2026-mortgage-roadmap", "Self-Employed and House Hunting? Your 2026 Mortgage Roadmap"],
    ["2026-02-05", "why-you-should-list-your-home-for-sale-after-the-super-bowl", "Why You Should List Your Home for Sale After the Super Bowl"],
    ["2026-01-26", "did-you-know-homeowners-are-40x-wealthier-than-renters", "Did You Know: Homeowners Are 40x Wealthier Than Renters?"],
    ["2026-01-18", "the-real-numbers-behind-refinancing-and-the-free-refinance-myth", "Is It Time? The Real Numbers Behind Refinancing (and the “Free Refinance” Myth)"],
    ["2025-12-22", "2026-chicagoland-real-estate-mortgage-market-outlook", "2026 Chicagoland Real Estate & Mortgage Market Outlook"],
    ["2025-12-15", "whats-the-difference-between-mortgage-rate-and-apr-and-why-does-it-matter", "What’s the Difference Between Mortgage Rate and APR? And Why Does it Matter?"],
    ["2025-07-15", "why-homebuyers-should-share-their-loan-quotes-and-what-they-risk-by-staying-silent", "Why Homebuyers Should Share Their Loan Quotes—And What They Risk by Staying Silent"],
    ["2025-03-24", "refinancing-in-a-high-interest-rate-environment-is-it-worth-it", "Refinancing in a High Interest Rate Environment: Is It Worth It?"],
    ["2025-03-21", "your-ultimate-guide-to-mortgage-pre-approval", "Your Ultimate Guide to Mortgage Pre-Approval"],
    ["2025-02-13", "mortgage-trends-for-2025-predictions-and-insights", "Mortgage Trends For 2025: Predictions and Insights"],
    ["2025-02-03", "how-to-get-a-mortgage-after-foreclosure-on-a-timeshare", "How to Get A Mortgage After Foreclosure On A Timeshare"],
    ["2024-12-17", "how-va-loans-make-home-buying-easier-for-military-families", "How VA Loans Make Home Buying Easier for Military Families"],
    ["2024-11-20", "how-do-i-know-when-its-time-to-stop-renting-buy-a-home", "How Do I Know When It’s Time to Stop Renting & Buy A Home?"],
    ["2024-10-07", "can-i-refinance-my-home-more-than-once", "Can I Refinance My Home More Than Once?"],
    ["2024-10-03", "should-i-wait-for-interest-rates-to-come-down-before-buying-a-home", "Should I Wait For Interest Rates to Come Down Before Buying A Home?"],
    ["2024-08-29", "when-should-i-talk-to-a-mortgage-lender-before-buying-a-home", "When Should I Talk to A Mortgage Lender Before Buying A Home?"],
    ["2024-08-29", "how-do-i-calculate-investment-income-from-real-estate", "How Do I Calculate Investment Income from Real Estate?"],
    ["2024-07-24", "exploring-your-options-qm-vs-non-qm-loans", "Exploring Your Options — QM Vs. Non-QM Loans"],
    ["2024-07-18", "less-is-sometimes-more-how-a-lower-down-payment-might-get-you-a-better-interest-rate", "Less is (Sometimes) More: How a Lower Down Payment Might Get You A Better Interest Rate"],
    ["2024-06-21", "renovation-dreams-financing-options-for-home-improvement-projects", "Renovation Dreams? Financing Options for Home Improvement Projects"],
    ["2024-05-21", "the-power-of-a-strong-credit-score-tips-for-boosting-your-mortgage-eligibility", "The Power of a Strong Credit Score: Tips for Boosting Your Mortgage Eligibility"],
    ["2024-05-20", "myth-vs-reality-debunking-common-mortgage-misconceptions", "Myth vs. Reality: Debunking Common Mortgage Misconceptions"],
    ["2024-04-19", "hard-credit-pull-vs-soft-credit-inquiry-whats-the-difference", "Hard Credit Pull vs Soft Credit Inquiry: What’s the Difference?"],
    ["2024-04-15", "tapping-into-your-homes-value-a-comprehensive-guide-to-helocs-home-equity-loans", "Tapping into Your Home’s Value: A Comprehensive Guide to HELOCs & Home Equity Loans"],
    ["2024-03-15", "diversifying-mortgage-options-an-overview-of-portfolio-products", "Diversifying Mortgage Options: An Overview of Portfolio Products"],
    ["2024-02-28", "single-premium-mortgage-insurance-is-it-right-for-your-home-loan", "Single Premium Mortgage Insurance: Is It Right for Your Home Loan?"],
    ["2024-02-07", "family-opportunity-mortgages-assisting-loved-ones-in-homebuying", "Family Opportunity Mortgages: Assisting Loved Ones in Homebuying"],
    ["2024-01-22", "how-does-the-federal-reserve-affect-my-mortgage-rate", "How Does the Federal Reserve Affect My Mortgage Rate?"],
    ["2024-01-05", "2024-mortgage-loan-limits-conventional-conforming-fha", "2024 Mortgage Loan Limits: Conventional, Conforming, FHA"],
    ["2023-12-07", "2024-chicagoland-real-estate-and-mortgage-market-outlook", "2024 Chicagoland Real Estate and Mortgage Market Outlook"],
    ["2023-11-27", "demystifying-mortgage-insurance-essential-insights-for-homebuyers", "Demystifying Mortgage Insurance: Essential Insights for Homebuyers"],
    ["2023-11-03", "assumable-mortgages-can-i-take-over-a-sellers-mortgage", "Assumable Mortgages: Can I Take Over A Seller’s Mortgage?"],
    ["2023-11-01", "how-to-sell-your-home-in-the-winter", "How to Sell Your Home in the Winter"],
    ["2023-10-11", "whats-the-difference-between-a-limited-and-full-condo-review", "What’s the Difference Between a Limited and Full Condo Review?"],
    ["2023-09-25", "refinancing-for-a-better-rate-when-to-pull-the-trigger-and-save", "Refinancing for a Better Rate: When to Pull the Trigger and Save"],
    ["2023-09-14", "a-guide-to-the-self-sufficiency-rule-for-fha-purchases", "A Guide to the Self-Sufficiency Rule for FHA Purchases"],
    ["2023-08-23", "building-wealth-with-multi-unit-properties-your-financing-options", "Building Wealth with Multi-Unit Properties: Your Financing Options"],
    ["2023-08-07", "exploring-government-backed-mortgage-programs-fha-va-and-usda-loans", "Exploring Government-Backed Mortgage Programs: FHA, VA, and USDA Loans"],
    ["2023-08-02", "understanding-mortgage-points-or-discount-points-are-they-worth-it", "Understanding Mortgage Points or Discount Points: Are They Worth It?"],
    ["2023-07-19", "mortgage-secrets-revealed-things-ive-learned-as-a-lender-that-i-wish-i-knew-as-an-agent", "Mortgage Secrets Revealed: Things I’ve Learned As A Lender That I Wish I Knew As An Agent"],
    ["2023-07-05", "what-is-an-appraisal-gap-waiver-and-should-i-use-one", "What is an Appraisal Gap Waiver, and Should I Use One?"],
    ["2023-06-16", "4-frequently-asked-questions-from-real-estate-investors", "4 Frequently Asked Questions From Real Estate Investors"],
    ["2023-05-31", "how-do-recessions-impact-home-prices", "How Do Recessions Impact Home Prices?"],
    ["2023-05-26", "how-to-overcome-the-fear-of-becoming-a-homeowner", "How to Overcome the Fear of Becoming a Homeowner"],
    ["2023-05-07", "how-can-closing-credits-reduce-my-out-of-pocket-expenses-when-buying-a-home", "How Can Closing Credits Reduce My Out-Of-Pocket Expenses When Buying A Home?"],
    ["2023-04-26", "how-does-medical-debt-impact-my-ability-to-get-a-mortgage", "Does Medical Debt Affect Buying a House and Mortgage Approval?"],
    ["2023-03-30", "how-do-student-loans-impact-my-ability-to-get-a-mortgage", "How Do Student Loans Impact My Ability to Get A Mortgage?"],
    ["2023-03-27", "how-do-i-hack-my-rent", "How Do I Hack My Rent?"],
    ["2023-03-15", "how-will-changes-in-credit-score-calculation-affect-you", "How Will Changes in Credit Score Calculation Affect You?"],
    ["2023-02-28", "buying-a-chicago-home-in-an-environment-of-rising-rental-prices", "Buying a Chicago Home in an Environment of Rising Rental Prices"],
    ["2023-02-23", "frequently-asked-questions-about-fha-loans", "Frequently Asked Questions About FHA Loans"],
    ["2023-01-30", "how-much-do-i-need-for-a-down-payment", "How Much Do I Need for A Down Payment?"],
    ["2023-01-17", "what-is-dscr-debt-service-coverage-ratio-financing-and-how-can-i-use-it-to-expand-my-portfolio", "What is DSCR (Debt Service Coverage Ratio) Financing and How Can I Use it to Expand my Portfolio"],
    ["2023-01-13", "applying-for-a-mortgage-heres-what-you-should-avoid-once-you-do", "Applying For a Mortgage? Here’s What You Should Avoid Once You Do"],
    ["2022-12-29", "2023-chicagoland-real-estate-market-outlook", "2023 Chicagoland Real Estate Market Outlook"],
    ["2022-12-19", "illinois-down-payment-assistance-programs", "Taking Advantage of Illinois Down-Payment Assistance Programs"],
    ["2022-11-29", "can-i-get-a-mortgage-with-an-itin-and-no-social-security-number", "Can I Get a Mortgage with an ITIN (and no Social Security Number)?"],
    ["2022-10-27", "how-can-i-remove-my-ex-spouse-from-my-mortgage", "How Can I Remove My Ex Spouse From My Mortgage?"],
    ["2022-10-11", "what-is-a-mortgage-rate-buydown-and-how-does-it-work", "What is A Mortgage Rate Buydown And How Does It Work?"],
    ["2022-10-04", "what-is-a-mortgage-recast-and-how-can-it-help", "What is A Mortgage Recast – And How Can it Help?"],
    ["2022-09-28", "what-are-the-documents-required-for-a-home-loan", "What are the Documents Required for a Home Loan?"],
    ["2022-09-14", "im-under-contract-on-my-dream-home-now-what", "I’m Under Contract on My Dream Home – Now What?"],
    ["2022-08-18", "what-factors-impact-my-mortgage-interest-rate", "What Factors Impact My Mortgage Interest Rate?"],
    ["2022-08-08", "what-is-a-203k-renovation-loan-and-is-it-right-for-me", "What is a 203k Renovation Loan and Is It Right for Me?"],
    ["2022-07-21", "why-todays-mortgages-arent-the-same-as-2006-2007", "Why Today’s Mortgages Aren’t the Same as 2006-2007"],
    ["2022-07-13", "what-is-a-homestyle-renovation-loan-and-is-it-right-for-me", "What is a HomeStyle Renovation Loan, and Is It Right for Me?"],
    ["2022-07-06", "do-i-need-a-us-credit-score-to-buy-a-home-in-america", "Do I Need a US Credit Score to Buy a Home in America?"],
    ["2022-06-29", "whats-the-difference-between-preapproval-and-prequalification", "What’s the Difference Between a Preapproval and a Prequalification?"],
    ["2022-06-24", "a-step-by-step-guide-to-the-mortgage-process", "A Step By Step Guide to the Mortgage Process"],
    ["2022-05-15", "how-much-does-it-cost-to-close-on-my-home-purchase", "How Much Does It Cost to Close on My Home Purchase?"],
    ["2022-05-14", "mortgage-terms-you-should-know", "Mortgage Terms You Should Know"],
    ["2022-05-10", "faqs-about-closing-costs-what-you-need-to-know", "FAQs About Closing Costs: What You Need to Know"]
  ];

  var TOPICS = [
    ["all", "All articles", null],
    ["buying", "Buying a home", /buy|homebuyer|house-hunting|pre-?approval|prequalification|under-contract|stop-renting|hack-my-rent|down-payment|family-opportunity|itin|becoming-a-homeowner|talk-to-a-mortgage-lender|share-their-loan-quotes|appraisal-gap|assumable|homebuying|applying-for-a-mortgage|documents-required|mortgage-process|condo-review/],
    ["refi", "Refinancing & equity", /refinanc|heloc|home-equity|recast|remove-my-ex-spouse|tapping/],
    ["gov", "FHA · VA · USDA", /-fha|-va-|usda|government-backed|self-sufficiency|fha-|va-loans/],
    ["credit", "Credit & debt", /credit|medical-debt|student-loans/],
    ["rates", "Rates, costs & terms", /rate|apr|discount-points|buydown|closing|mortgage-insurance|federal-reserve|loan-limits|terms-you-should-know|myth|secrets|portfolio-products|mortgages-arent|recessions|trends|wealthier/],
    ["invest", "Investing & multi-unit", /invest|multi-unit|dscr|investment-income|self-sufficiency/],
    ["reno", "Renovation", /renovation|203k|homestyle/],
    ["chicago", "Chicago & Illinois", /chicago|chicagoland|illinois/],
    ["self", "Self-employed & non-QM", /self-employed|non-qm|qm-vs/]
  ];

  var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  function fmtDate(iso){
    var p = iso.split("-");
    return MONTHS[parseInt(p[1],10)-1] + " " + parseInt(p[2],10) + ", " + p[0];
  }
  function postUrl(slug){ return slug + "/"; }

  /* Featured: three newest */
  var featured = document.getElementById("featured");
  POSTS.slice(0,3).forEach(function(p){
    var a = document.createElement("a");
    a.className = "post-card"; a.href = postUrl(p[1]);
    var d = document.createElement("div"); d.className = "date"; d.textContent = fmtDate(p[0]);
    var h = document.createElement("h3"); h.textContent = p[2];
    var r = document.createElement("div"); r.className = "read"; r.textContent = "Read the article →";
    a.appendChild(d); a.appendChild(h); a.appendChild(r);
    featured.appendChild(a);
  });

  /* Topic chips */
  var chipsEl = document.getElementById("topicChips");
  var activeTopic = "all";
  TOPICS.forEach(function(t){
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = t[1];
    b.setAttribute("aria-pressed", t[0] === "all" ? "true" : "false");
    b.addEventListener("click", function(){
      activeTopic = t[0];
      chipsEl.querySelectorAll(".chip").forEach(function(c){ c.setAttribute("aria-pressed","false"); });
      b.setAttribute("aria-pressed","true");
      render();
    });
    chipsEl.appendChild(b);
  });

  var searchEl = document.getElementById("postSearch");
  var listEl = document.getElementById("postList");
  var countEl = document.getElementById("hubCount");
  var toggleBtn = document.getElementById("hubToggle");
  var expanded = false;
  var PAGE = 12;

  function matches(p){
    var topic = TOPICS.filter(function(t){ return t[0] === activeTopic; })[0];
    if (topic[2] && !topic[2].test(p[1])) return false;
    var q = searchEl.value.trim().toLowerCase();
    if (q && p[2].toLowerCase().indexOf(q) === -1 && p[1].replace(/-/g," ").indexOf(q) === -1) return false;
    return true;
  }

  function render(){
    var filtered = POSTS.filter(matches);
    var filtering = activeTopic !== "all" || searchEl.value.trim() !== "";
    var shown = (expanded || filtering) ? filtered : filtered.slice(0, PAGE);
    listEl.innerHTML = "";
    if (filtered.length === 0){
      var li = document.createElement("li");
      li.className = "hub-empty";
      li.textContent = "No articles match that search. Try a shorter keyword — or email Jason at jason@jasonlends.com.";
      listEl.appendChild(li);
    }
    shown.forEach(function(p){
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = postUrl(p[1]);
      var d = document.createElement("span"); d.className = "d"; d.textContent = fmtDate(p[0]);
      var t = document.createElement("span"); t.className = "t"; t.textContent = p[2];
      var ar = document.createElement("span"); ar.className = "a"; ar.setAttribute("aria-hidden","true"); ar.textContent = "→";
      a.appendChild(d); a.appendChild(t); a.appendChild(ar);
      li.appendChild(a);
      listEl.appendChild(li);
    });
    countEl.textContent = filtering
      ? "Showing " + filtered.length + " of " + POSTS.length + " articles."
      : "Showing " + shown.length + " of " + POSTS.length + " articles, newest first.";
    toggleBtn.style.display = filtering ? "none" : "";
    toggleBtn.textContent = expanded ? "Show fewer articles" : "Show all " + POSTS.length + " articles";
  }
  searchEl.addEventListener("input", render);
  toggleBtn.addEventListener("click", function(){ expanded = !expanded; render(); });
  render();

  /* Newsletter posts to Mailchimp; light client-side validation only. */
  var newsForm = document.getElementById("newsForm");
  if (newsForm) newsForm.addEventListener("submit", function(e){
    var email = document.getElementById("newsEmail").value.trim();
    var msg = document.getElementById("newsMsg");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      e.preventDefault();
      if (msg) msg.textContent = "Please enter a valid email address.";
    } else if (msg) {
      msg.textContent = "Thanks — check the new tab to confirm your subscription.";
    }
  });
})();

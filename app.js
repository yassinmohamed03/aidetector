/* طبيعي — UI */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const CFG = window.APP_CONFIG || {};
  let lang = localStorage.getItem('tabeei-lang') || 'ar';

  const D = {
    ar: {
      'nav.detect': 'الفحص', 'nav.humanize': 'الصياغة', 'nav.limits': 'الحدود', 'nav.setup': 'التشغيل',
      'hero.eyebrow': 'كاشف الذكاء الاصطناعي · عربي وإنجليزي',
      'hero.title.a': 'النص ده', 'hero.title.em': 'بشري', 'hero.title.b': 'ولا آلة؟',
      'hero.lede': 'الصق نص، أو ارفع ملف، أو حط كود. بتطلعلك نسبة مع حد ثقة، وبنقولك إيه اللي خلّى النص يبان آلي. وبعدين تحوّله لأسلوب بشري وتشوف كل كلمة اتغيرت.',
      'hero.cta': 'افحص نص', 'hero.cta2': 'اعرف الحدود الأول',
      'hero.chip1': 'PDF و Word مدعومين', 'hero.chip2': 'من غير تسجيل', 'hero.chip3': 'نتيجة مع حد ثقة',
      's1.label': 'الفحص', 's1.title': 'النسبة لوحدها مضللة',
      's1.lede': 'عشان كده كل نتيجة بتطلع مع حد ثقة، ومع الإشارات اللي بنت عليها. في الوضع المباشر النص اللي بتبعته بيتبعت للسيرفر يتفحص، والملف نفسه بيتقرا في متصفحك بس.',
      'send.note': 'في الوضع المباشر، النص اللي بتبعته بيتبعت لسيرفر الموقع، ومنه لخدمة الفحص أو لموديل AI على Cloudflare عشان يتعالج. لو رفعت ملف، الملف بيتقرا في متصفحك لكن النص اللي بيتطلع منه بيتبعت بنفس الطريقة. متبعتش نص أو مستند سري.',
      'tab.text': 'نص', 'tab.file': 'ملف', 'tab.code': 'كود',
      'ph.text': 'الصق النص هنا… ١٢٠ كلمة على الأقل تدّي نتيجة أدق.',
      'unit.words': 'كلمة', 'unit.lines': 'سطر',
      'btn.sample': 'جرّب مثال', 'btn.check': 'افحص النص', 'btn.check.code': 'اقرا الكود', 'btn.clear': 'امسح',
      'drop.title': 'اسحب ملف هنا أو اضغط للاختيار', 'drop.sub': 'PDF · DOCX · TXT — بيتقرا في المتصفح، والنص بيتبعت في الوضع المباشر',
      'code.tag': 'رأي مش قياس', 'code.note': 'مفيش كاشف كود موثوق. هنا بنقرا أسلوب الكود ونقولك ملاحظات، من غير نسبة مئوية.',
      'result.empty': 'النتيجة هتظهر هنا.',
      's2.label': 'إعادة الصياغة', 's2.title': 'خليه يبان بشري',
      's2.lede': 'إعادة صياغة بأسلوب تختاره، ومعاها مقارنة كلمة بكلمة عشان تشوف بالظبط إيه اللي اتغير.',
      'h.input': 'النص الأصلي', 'h.ph': 'حط النص اللي عايز تعيد صياغته…', 'h.output': 'النتيجة',
      'h.view.diff': 'التغييرات', 'h.view.final': 'النص النهائي', 'h.empty': 'النتيجة هتظهر هنا كلمة بكلمة.',
      'h.warn': 'راجع الأسماء والأرقام والاقتباسات بنفسك',
      'h.send': 'التحويل في الوضع المباشر بيبعت النص لسيرفر الموقع ولموديل AI على Cloudflare (Workers AI) عشان يتعاد صياغته. متبعتش نص سري.',
      'h.fine': 'التحويل مش بيضمن إن أي كاشف هيقول إن النص بشري، وممكن يغيّر معنى جملة. اقرا الناتج قبل ما تستخدمه.',
      'btn.humanize': 'حوّل النص', 'btn.copy': 'انسخ',
      'tone.natural': 'طبيعي', 'tone.academic': 'أكاديمي', 'tone.simple': 'بسيط', 'tone.friendly': 'ودّي', 'tone.short': 'مختصر',
      's3.label': 'الحدود', 's3.title': 'اللي الأداة مش هتقدر تعمله',
      'lim1.t': 'مفيش كاشف بيقول الحقيقة ١٠٠٪',
      'lim1.p': 'كل الأدوات، بما فيها دي، بتخمّن من أنماط الأسلوب. نسبة ٩٠٪ معناها إن النص شبه النصوص اللي الموديلات بتكتبها، مش دليل.',
      'lim2.t': 'اللي الإنجليزي مش لغتهم الأم بيتظلموا',
      'lim2.p': 'النصوص دي معروفة إنها بتاخد نسب AI أعلى من غيرها، لأن الكتابة الحذرة والمباشرة بتشبه أسلوب الموديلات. لو الإنجليزي مش لغتك الأولى، خد النسبة كإشارة مش حكم.',
      'lim3.t': 'الكود مالوش كاشف حقيقي',
      'lim3.p': 'الكود الصح بيشبه الكود الصح. عشان كده تبويب الكود بيقول رأي في الأسلوب، ومش بيدّي نسبة مئوية، ومش بيتهم حد.',
      'lim4.t': 'الـ humanizer مش سحر',
      'lim4.p': 'هو إعادة صياغة بموديل لغوي. ممكن يقلل النسبة، وممكن يخرب معنى أو يغيّر رقم. أي نص بيتسلّم لحد مسؤوليتك إنت.',
      's4.label': 'الخصوصية', 's4.title': 'إيه اللي بيحصل لنصك',
      'priv1': 'الملفات (PDF وWord) بتتقري جوه المتصفح: الملف نفسه مش بيترفع. اللي بيتبعت في الوضع المباشر هو النص اللي بيتطلع منه.',
      'priv2': 'مفيش حسابات ولا تتبّع. الصفحة مش بتحتفظ بنصك، والتخزين الوحيد في المتصفح هو اختيار اللغة.',
      'priv3': 'في الوضع المباشر، الكشف وإعادة الصياغة بيبعتوا النص لسيرفر الموقع، ومنه لخدمة الفحص أو لموديل AI على Cloudflare. كود الـ Worker مش بيحفظ النص، بيعدّ الطلبات لكل IP في الذاكرة بس عشان يحدد المعدل.',
      'priv4': 'متبعتش نص أو مستند سري: النص بيعدّي على خدمات تانية (Sapling أو AI or Not للفحص، وWorkers AI للصياغة) عشان يتعالج.',
      's5.label': 'التشغيل', 's5.title': 'تفعيل الكشف المباشر',
      's5.lede': 'الموقع شغال من غير أي حساب. لما تحط رابط السيرفر في config.js، الكشف وإعادة الصياغة بيتبعتوا لسيرفر صغير على Cloudflare شايل المفتاح، والمفتاح عمره ما بيوصل للمتصفح. من غير الرابط، كل حاجة بتشتغل في المتصفح بمحرّك تقدير محلي.',
      'st1.t': 'حساب Cloudflare (مجاني)', 'st1.p': 'من cloudflare.com، وبعد كده تثبيت wrangler من التيرمنال: npm i -g wrangler',
      'st2.t': 'نشر الـ Worker', 'st2.p': 'من جذر الريبو: wrangler deploy. هيديك رابط زي https://tabeei.NAME.workers.dev',
      'st3.t': 'مفتاح الكشف', 'st3.p': 'حساب على sapling.ai وتاخد مفتاح، وبعد كده wrangler secret put SAPLING_API_KEY. أو AIORNOT_API_KEY من aiornot.com.',
      'st4.t': 'اربط الموقع بالسيرفر', 'st4.p': 'في config.js حط الرابط في workerUrl. خلاص، النسبة بقت من الخدمة والمؤشر في الأعلى بيتحول لـ «كشف مباشر».',
      'cost.label': 'التكلفة', 'cost.cf': 'Cloudflare Workers', 'cost.cf.v': 'خطة مجانية',
      'cost.ai': 'Workers AI (إعادة الصياغة)', 'cost.ai.v': 'خطة مجانية',
      'cost.sap': 'Sapling (الفحص)', 'cost.sap.v': '~$0.005 / 1000 حرف',
      'cost.aio': 'AI or Not (بديل)', 'cost.aio.v': 'مجاني لحد مليون كلمة/شهر',
      'cost.note': 'الأسعار من صفحات الخدمات نفسها وقت البناء. راجعها قبل ما تشحن رصيد.',
      'foot.sub': 'فحص وإعادة صياغة — أداة شخصية',
      'status.local': 'وضع محلي', 'status.live': 'كشف مباشر',
      'status.local.t': 'المحرّك المحلي شغال. الكشف المباشر محتاج مفتاح على السيرفر.',
      'status.live.t': 'النسبة جاية من موديل AI على السيرفر، مش كاشف تجاري معاير.',
      'src.judge': 'رأي موديل AI',
      'verdict.ai': 'غالبًا مكتوب بالـ AI', 'verdict.leanAI': 'فيه علامات AI', 'verdict.unclear': 'مش واضح', 'verdict.human': 'غالبًا بشري',
      'band.high': 'ثقة عالية', 'band.mid': 'ثقة متوسطة', 'band.low': 'ثقة منخفضة',
      'score.cap': 'احتمال إنه مكتوب بالـ AI',
      'caveat.local': 'ده تقدير محلي من أنماط الأسلوب، مش خدمة كشف. النسبة بتزيد دقتها مع نص أطول.',
      'caveat.api': 'النسبة دي رأي موديل AI على السيرفر، مش كاشف تجاري معاير. دقتها بتقل مع النص القصير، والكتّاب اللي الإنجليزي مش لغتهم الأم معروف إنهم بياخدوا نسب أعلى غلط.',
      'signals.label': 'الإشارات اللي بنت عليها', 'sig.burstiness': 'تفاوت طول الجمل', 'sig.cliche': 'عبارات جاهزة', 'sig.variety': 'ثراء المفردات',
      'sig.starts': 'تنوّع بدايات الجمل', 'sig.personal': 'أسلوب شخصي', 'sig.punctuation': 'تنوّع الترقيم', 'sig.paragraphs': 'تشابه الفقرات',
      'sig.burstiness.d': 'البشر بيكتبوا جمل قصيرة وطويلة مع بعض. الجمل المتساوية إشارة آلية.',
      'sig.cliche.d': 'عبارات زي «من المهم أن نلاحظ» بتتكرر في نصوص الموديلات.',
      'sig.variety.d': 'المفردات المتكررة قللت التنوع. البشر بيجيبوا كلمات أكتر.',
      'sig.starts.d': 'لو كل الجمل بتبدأ بنفس الكلمة، الأسلوب يبان آلي.',
      'sig.personal.d': 'ضمائر وأسلوب شخصي وكلام مباشر بيرجّح إن كاتب بشري.',
      'sig.punctuation.d': 'ترقيم محدود جدًا (فواصل ونقط بس) بيشبه مخرجات الموديلات.',
      'sig.paragraphs.d': 'فقرات بنفس الطول بالظبط إشارة على توليد منظم.',
      'code.aiish': 'الأسلوب منظم أكتر من الطبيعي', 'code.humanish': 'الأسلوب فيه آثار كتابة بشرية', 'code.mixed': 'الأسلوب مختلط',
      'code.aiish.p': 'تعليقات كتير على كل خطوة، إيقاع سطور منتظم، وأسماء متسقة جدًا. ده أسلوب الموديلات، ومش دليل.',
      'code.humanish.p': 'تعليقات أقل، سطور متفاوتة، وآثار تجريب زي console.log. الكود البشري بيبان كده أكتر.',
      'code.mixed.p': 'الإشارات متضاربة، ومفيش نمط واضح. وده طبيعي: مفيش كاشف كود موثوق.',
      'note.comments': 'كثافة التعليقات', 'note.aiComments': 'تعليقات شرح خطوة بخطوة', 'note.rhythm': 'تفاوت طول السطور',
      'note.naming': 'اتساق التسمية', 'note.debug': 'آثار تجريب (log)', 'note.lines': 'سطور الكود',
      'err.empty': 'اكتب أو الصق نص الأول.', 'err.short': 'النص قصير جدًا. ٦٠ كلمة على الأقل تدّي إشارة معقولة.',
      'err.file': 'مش عارف أقرا الملف ده. جرّب PDF أو DOCX أو TXT.', 'err.filetype': 'النوع ده مش مدعوم. PDF أو DOCX أو TXT بس.',
      'err.human.empty': 'حط نص الأول عشان أحوّله.', 'err.net': 'السيرفر مش راد. رجعت للمحرّك المحلي.',
      'h.nochange': 'النص أصلًا نضيف — مفيش تغيير محتاج يتعمل في الوضع المحلي.',
      'h.local': 'الوضع المحلي بيعمل تحسين قواعدي بس. إعادة الصياغة الحقيقية بالـ AI بتشتغل لما السيرفر يتفعّل.',
      'file.reading': 'بيقرا الملف…', 'copied': 'اتنسخ'
    },
    en: {
      'nav.detect': 'Check', 'nav.humanize': 'Rewrite', 'nav.limits': 'Limits', 'nav.setup': 'Setup',
      'hero.eyebrow': 'AI detector · Arabic and English',
      'hero.title.a': 'Written by a', 'hero.title.em': 'human', 'hero.title.b': 'or a machine?',
      'hero.lede': 'Paste text, upload a file, or drop in code. You get a score with a confidence band, and the signals behind it. Then rewrite it to read like a person wrote it, and see every word that changed.',
      'hero.cta': 'Check a text', 'hero.cta2': 'Read the limits first',
      'hero.chip1': 'PDF and Word supported', 'hero.chip2': 'No sign-up', 'hero.chip3': 'Score with a confidence band',
      's1.label': 'The check', 's1.title': 'A bare percentage misleads',
      's1.lede': 'So every result comes with a confidence band and the signals it was built on. In live mode the text you submit goes to the server to be checked. A file itself is only read in your browser.',
      'send.note': "In live mode the text you submit is sent to this site's server, and from there to the detection service or an AI model on Cloudflare, to be processed. If you use a file, the file is read in your browser, but the text taken from it is sent the same way. Do not submit confidential text or documents.",
      'tab.text': 'Text', 'tab.file': 'File', 'tab.code': 'Code',
      'ph.text': 'Paste your text here. Around 120 words gives a steadier read.',
      'unit.words': 'words', 'unit.lines': 'lines',
      'btn.sample': 'Try an example', 'btn.check': 'Check text', 'btn.check.code': 'Read the code', 'btn.clear': 'Clear',
      'drop.title': 'Drop a file here, or click to choose', 'drop.sub': 'PDF · DOCX · TXT — read in your browser; the text is sent in live mode',
      'code.tag': 'Opinion, not a measurement', 'code.note': 'No trustworthy code detector exists. This reads the style of the code and reports observations, with no percentage.',
      'result.empty': 'Your result appears here.',
      's2.label': 'The rewrite', 's2.title': 'Make it read human',
      's2.lede': 'A rewrite in a tone you pick, with a word-by-word comparison so you see exactly what changed.',
      'h.input': 'Original', 'h.ph': 'Paste the text you want rewritten…', 'h.output': 'Result',
      'h.view.diff': 'Changes', 'h.view.final': 'Final text', 'h.empty': 'The result appears here, word by word.',
      'h.warn': 'Check names, numbers and quotes yourself',
      'h.send': "Rewriting in live mode sends your text to this site's server and to an AI model on Cloudflare (Workers AI) to be rewritten. Do not submit confidential text.",
      'h.fine': 'A rewrite does not guarantee any detector will call the text human, and it can change a sentence\u2019s meaning. Read the output before you use it.',
      'btn.humanize': 'Rewrite', 'btn.copy': 'Copy',
      'tone.natural': 'Natural', 'tone.academic': 'Academic', 'tone.simple': 'Simple', 'tone.friendly': 'Friendly', 'tone.short': 'Short',
      's3.label': 'Limits', 's3.title': 'What this tool cannot do',
      'lim1.t': 'No detector tells the truth 100%',
      'lim1.p': 'Every tool, this one included, guesses from style patterns. A score of 90% means the text looks like what models write. It is not proof.',
      'lim2.t': 'Non-native English writers get flagged more',
      'lim2.p': 'Their writing is known to score higher as AI, because careful, plain prose looks like model output. If English is not your first language, treat the score as a signal, not a verdict.',
      'lim3.t': 'Code has no real detector',
      'lim3.p': 'Correct code looks like correct code. So the code tab reports a style opinion, gives no percentage, and accuses no one.',
      'lim4.t': 'A humanizer is not magic',
      'lim4.p': 'It is an LLM rewrite. It may lower a score, and it may damage meaning or change a number. Whatever you submit is still on you.',
      's4.label': 'Privacy', 's4.title': 'What happens to your text',
      'priv1': 'PDF and Word files are read inside your browser: the file itself is not uploaded. What goes to the check in live mode is the text taken from it.',
      'priv2': 'No accounts, no tracking. The page keeps no copy of your text; the only thing stored in your browser is your language choice.',
      'priv3': 'In live mode both the check and the rewrite send your text to this site\u2019s server, and from there to the detection service or an AI model on Cloudflare. The worker code stores no text; it only counts requests per IP in memory to rate-limit.',
      'priv4': 'Do not submit confidential text or documents: your text passes through other services (Sapling or AI or Not for the check, Workers AI for the rewrite) to be processed.',
      's5.label': 'Setup', 's5.title': 'Turning on live detection',
      's5.lede': 'The site works with no account. Once a server URL is set in config.js, the check and the rewrite are sent to a small Cloudflare server that holds the key, and the key never reaches the browser. Without that URL, everything runs in your browser on a local estimation engine.',
      'st1.t': 'A Cloudflare account (free)', 'st1.p': 'From cloudflare.com, then install wrangler: npm i -g wrangler',
      'st2.t': 'Deploy the worker', 'st2.p': 'From the repo root: wrangler deploy. You get a URL like https://tabeei.NAME.workers.dev',
      'st3.t': 'A detection key', 'st3.p': 'Create a sapling.ai account, then wrangler secret put SAPLING_API_KEY. Or AIORNOT_API_KEY from aiornot.com.',
      'st4.t': 'Point the site at it', 'st4.p': 'Put the URL in workerUrl inside config.js. The badge at the top switches to live.',
      'cost.label': 'Cost', 'cost.cf': 'Cloudflare Workers', 'cost.cf.v': 'Free plan',
      'cost.ai': 'Workers AI (rewrite)', 'cost.ai.v': 'Free tier',
      'cost.sap': 'Sapling (detection)', 'cost.sap.v': '~$0.005 / 1,000 chars',
      'cost.aio': 'AI or Not (alternative)', 'cost.aio.v': 'Free to 1M words / month',
      'cost.note': 'Prices from each service\u2019s own page at build time. Check them before you top up.',
      'foot.sub': 'Detection and rewriting — a personal tool',
      'status.local': 'Local mode', 'status.live': 'Live detection',
      'status.local.t': 'Running the local engine. Live detection needs a key on the server.',
      'status.live.t': 'The score comes from an AI model on the server, not a calibrated commercial detector.',
      'src.judge': 'AI model opinion',
      'verdict.ai': 'Most likely AI-written', 'verdict.leanAI': 'Shows AI marks', 'verdict.unclear': 'Unclear', 'verdict.human': 'Most likely human',
      'band.high': 'High confidence', 'band.mid': 'Medium confidence', 'band.low': 'Low confidence',
      'score.cap': 'Likelihood it is AI-written',
      'caveat.local': 'A local estimate from style patterns, not a detection service. Longer text gives a steadier read.',
      'caveat.api': "This score is an AI model's opinion on the server, not a calibrated commercial detector. It is weaker on short text, and non-native English writers are known to score higher than they should.",
      'signals.label': 'The signals behind it', 'sig.burstiness': 'Sentence length spread', 'sig.cliche': 'Stock phrases', 'sig.variety': 'Vocabulary range',
      'sig.starts': 'Varied openings', 'sig.personal': 'Personal voice', 'sig.punctuation': 'Punctuation range', 'sig.paragraphs': 'Paragraph sameness',
      'sig.burstiness.d': 'People mix short and long sentences. Uniform lengths look machine-made.',
      'sig.cliche.d': 'Phrases like "it is important to note" recur in model output.',
      'sig.variety.d': 'Repeated vocabulary lowers range. People reach for more words.',
      'sig.starts.d': 'If most sentences open the same way, the style reads automated.',
      'sig.personal.d': 'Personal pronouns and direct speech point to a human writer.',
      'sig.punctuation.d': 'Very narrow punctuation (commas and full stops only) resembles model output.',
      'sig.paragraphs.d': 'Paragraphs of near-identical length suggest generated structure.',
      'code.aiish': 'More regular than code usually looks', 'code.humanish': 'Shows traces of human writing', 'code.mixed': 'Mixed style',
      'code.aiish.p': 'Step-by-step comments on every block, even line rhythm, very consistent naming. That is a model habit, not proof.',
      'code.humanish.p': 'Fewer comments, uneven lines, and traces of experimentation like console.log. Human code tends to look like this.',
      'code.mixed.p': 'The signals disagree and no pattern stands out. That is expected: no code detector is trustworthy.',
      'note.comments': 'Comment density', 'note.aiComments': 'Step-by-step comments', 'note.rhythm': 'Line length spread',
      'note.naming': 'Naming consistency', 'note.debug': 'Debug traces (log)', 'note.lines': 'Code lines',
      'err.empty': 'Write or paste some text first.', 'err.short': 'That is very short. Around 60 words gives a usable signal.',
      'err.file': 'I could not read that file. Try PDF, DOCX or TXT.', 'err.filetype': 'That file type is not supported. PDF, DOCX or TXT only.',
      'err.human.empty': 'Add some text to rewrite first.', 'err.net': 'The server did not answer. Fell back to the local engine.',
      'h.nochange': 'The text is already clean. Nothing to change in local mode.',
      'h.local': 'Local mode only does a grammar-level pass. Real AI rewriting runs once the server is on.',
      'file.reading': 'Reading the file…', 'copied': 'Copied'
    }
  };

  const t = k => (D[lang] && D[lang][k]) || (D.ar[k]) || k;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function applyLang(next) {
    lang = next;
    localStorage.setItem('tabeei-lang', lang);
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $$('[data-i18n]').forEach(el => { const v = t(el.dataset.i18n); if (v) el.textContent = v; });
    $$('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
    const lb = $('#lang-btn'); if (lb) lb.textContent = lang === 'ar' ? 'EN' : 'ع';
    document.title = lang === 'ar' ? 'طبيعي — كاشف الذكاء الاصطناعي وإعادة الصياغة' : "Tabee'i — AI detector and humanizer";
    document.querySelectorAll('.ruler-scale').forEach(el => { el.innerHTML = '<span>0</span><span>50</span><span>100</span>'; });
    updateStatus();
    countText(); countCode(); countHuman();
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
    if (lastResult) { lastKind === 'code' ? renderCodeResult(lastResult) : renderTextResult(lastResult); }
  }

  function updateStatus() {
    const live = !!(CFG.workerUrl && CFG.workerUrl.trim());
    const el = $('#status');
    el.dataset.state = live ? 'live' : 'local';
    el.title = t(live ? 'status.live.t' : 'status.local.t');
    $('#status-text').textContent = t(live ? 'status.live' : 'status.local');
  }

  function countWords(s) { return (String(s).match(/[\p{L}\p{N}][\p{L}\p{N}'’_-]*/gu) || []).length; }
  function countText() { const el = $('#count-text'); if (!el) return; const n = countWords($('#in-text').value); el.innerHTML = n + ' <span>' + t('unit.words') + '</span>'; el.classList.toggle('bad', n > 0 && n < 60); }
  function countHuman() { const el = $('#count-h'); if (!el) return; const n = countWords($('#in-human').value); el.innerHTML = n + ' <span>' + t('unit.words') + '</span>'; }
  function countCode() { const el = $('#count-code'); if (!el) return; const n = $('#in-code').value ? $('#in-code').value.split('\n').length : 0; el.innerHTML = n + ' <span>' + t('unit.lines') + '</span>'; }

  /* tabs */
  function initTabs() {
    const tabs = $$('.tab'), ink = $('.tab-ink');
    const move = el => {
      if (!ink || !el) return;
      const p = el.parentElement.getBoundingClientRect(), r = el.getBoundingClientRect();
      ink.style.width = r.width + 'px';
      ink.style.transform = 'translateX(' + (r.left - p.left) + 'px)';
    };
    const activate = el => {
      tabs.forEach(x => { x.classList.toggle('is-active', x === el); x.setAttribute('aria-selected', x === el); });
      $$('.pane').forEach(p => p.classList.toggle('is-active', p.dataset.pane === el.dataset.tab));
      move(el);
    };
    tabs.forEach(el => el.addEventListener('click', () => activate(el)));
    requestAnimationFrame(() => move($('.tab.is-active')));
    window.addEventListener('resize', () => move($('.tab.is-active')));
  }

  /* reveal */
  function initReveal() {
    const els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const d = Number(en.target.dataset.delay || 0) * 90;
        setTimeout(() => en.target.classList.add('in'), d);
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.92 && r.bottom > 0) { e.classList.add('in'); return; }
      io.observe(e);
    });
  }

  function initTopbar() {
    const bar = $('.topbar');
    const onScroll = () => bar.classList.toggle('stuck', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  /* ── result rendering ── */
  const RESULT = $('#result');
  let lastResult = null, lastKind = '';
  function setEmpty() {
    RESULT.innerHTML = '<div class="empty" id="result-empty"><span class="empty-mark" aria-hidden="true">§</span><p>' + esc(t('result.empty')) + '</p></div>';
  }
  function setError(msg) {
    RESULT.innerHTML = '<div class="empty" style="color:var(--rust)"><span class="empty-mark" style="color:var(--rust)">!</span><p>' + esc(msg) + '</p></div>';
  }

  function renderTextResult(res) {
    lastResult = res; lastKind = 'text';
    const dir = document.documentElement.dir;
    const side = dir === 'rtl' ? (100 - res.score) : res.score;
    const sigs = res.signals.map(s => {
      const w = Math.round(Math.abs(s.strength) * 100);
      const d = s.strength > 0.12 ? 'ai' : 'human';
      return '<li class="sig"><div class="sig-top"><span>' + esc(t('sig.' + s.id)) + '</span><b>' + esc(s.display) + '</b></div>' +
        '<div class="sig-bar"><i data-dir="' + d + '" style="width:' + w + '%"></i></div>' +
        '<p>' + esc(t('sig.' + s.id + '.d')) + '</p></li>';
    }).join('');
    RESULT.innerHTML =
      '<div class="verdict">' +
        '<div class="score-block">' +
          '<div class="score-num" data-count="' + res.score + '">0<small>%</small></div>' +
          '<div class="score-cap">' + esc(t('score.cap')) + '</div>' +
          '<span class="band" data-band="' + res.band + '"><i></i>' + esc(t('band.' + res.band)) + '</span>' +
        '</div>' +
        '<div class="verdict-main">' +
          '<p class="verdict-line">' + esc(t('verdict.' + res.verdict)) + '</p>' +
          (res.reason ? '<p class="verdict-sub">' + esc(res.reason) + '</p>' : '') +
          '<div class="ruler"><div class="ruler-track"></div><div class="ruler-ticks"></div>' +
            '<div class="ruler-needle" style="left:0"></div>' +
            '<div class="ruler-scale"><span>0</span><span>50</span><span>100</span></div></div>' +
          '<p class="label" style="margin:2px 0 0">' + esc(t('signals.label')) + '</p>' +
          '<ul class="signals">' + sigs + '</ul>' +
          '<p class="caveat"><span aria-hidden="true">§</span><span>' + esc(t(res.source === 'api' ? 'caveat.api' : 'caveat.local')) + '</span></p>' +
          '<p class="src">' + res.words + ' ' + esc(t('unit.words')) + ' · ' + res.sentences + ' · ' + esc(res.source === 'api' ? (res.provider || 'api') : t('status.local')) + '</p>' +
        '</div>' +
      '</div>';
    const num = RESULT.querySelector('.score-num');
    const needle = RESULT.querySelector('.ruler-needle');
    requestAnimationFrame(() => {
      if (needle) needle.style.left = 'calc(' + side + '% - 1px)';
      let n = 0;
      const step = Math.max(1, Math.round(res.score / 28));
      const tick = setInterval(() => {
        n = Math.min(res.score, n + step);
        num.innerHTML = n + '<small>%</small>';
        if (n >= res.score) clearInterval(tick);
      }, 22);
    });
  }

  function renderCodeResult(res) {
    lastResult = res; lastKind = 'code';
    const notes = res.notes.map(n => '<li><span>' + esc(t('note.' + n.id)) + ' — <b style="font-family:var(--mono);color:var(--cream)">' + esc(n.value) + '</b></span></li>').join('');
    RESULT.innerHTML =
      '<div class="code-read">' +
        '<span class="band" data-band="mid"><i></i>' + esc(t('code.tag')) + '</span>' +
        '<p class="verdict-line">' + esc(t('code.' + res.verdict)) + '</p>' +
        '<p class="verdict-sub">' + esc(t('code.' + res.verdict + '.p')) + '</p>' +
        '<ul class="notes">' + notes + '</ul>' +
        '<p class="caveat"><span aria-hidden="true">§</span><span>' + esc(t('code.note')) + '</span></p>' +
      '</div>';
  }

  /* ── detection ── */
  async function apiDetect(text) {
    const base = (CFG.workerUrl || '').trim().replace(/\/$/, '');
    if (!base) return null;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 20000);
    try {
      const r = await fetch(base + '/detect', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: text, lang: lang }), signal: ctrl.signal
      });
      if (r.status === 501) return null;
      if (!r.ok) throw new Error('http ' + r.status);
      const j = await r.json();
      if (typeof j.score !== 'number') return null;
      const score = Math.round(j.score);
      const w = countWords(text);
      return {
        score: score, words: w, sentences: (text.match(/[.!?؟]+/g) || []).length || 1,
        confidence: typeof j.confidence === 'number' ? j.confidence : 0.7,
        band: (j.confidence || 0.7) >= 0.66 ? 'high' : 'mid',
        verdict: score >= 78 ? 'ai' : score >= 58 ? 'leanAI' : score >= 42 ? 'unclear' : 'human',
        signals: [], source: 'api', provider: j.provider === 'workers-ai-judge' ? t('src.judge') : (j.provider || 'detector'), reason: j.reason || ''
      };
    } catch (e) { return { error: true }; } finally { clearTimeout(timer); }
  }

  async function runCheck(text, btn) {
    if (!text || !text.trim()) { setError(t('err.empty')); return; }
    if (countWords(text) < 60) { setError(t('err.short')); return; }
    btn && btn.classList.add('is-busy'); btn && (btn.disabled = true);
    try {
      const remote = await apiDetect(text);
      if (remote && remote.error) {
        const local = window.Engine.analyzeText(text, lang);
        renderTextResult(local);
        const p = document.createElement('p'); p.className = 'src'; p.textContent = t('err.net');
        RESULT.querySelector('.verdict-main')?.appendChild(p);
      } else if (remote) {
        const local = window.Engine.analyzeText(text, lang);
        remote.signals = local.signals;
        renderTextResult(remote);
      } else {
        renderTextResult(window.Engine.analyzeText(text, lang));
      }
    } finally { btn && btn.classList.remove('is-busy'); btn && (btn.disabled = false); }
  }

  /* ── file parsing (browser only) ── */
  let fileText = '', fileName = '';
  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }
  async function readPdf(file) {
    const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';
    const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    let out = [];
    for (let i = 1; i <= Math.min(doc.numPages, 60); i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      out.push(content.items.map(it => it.str).join(' '));
    }
    return out.join('\n\n');
  }
  async function readDocx(file) {
    if (!window.mammoth) await loadScript('https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js');
    const r = await window.mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return r.value || '';
  }
  async function handleFile(file) {
    const name = file.name || 'file';
    const ext = (name.split('.').pop() || '').toLowerCase();
    const meta = $('#file-meta'), label = $('#file-label');
    label.textContent = name;
    meta.textContent = t('file.reading');
    $('#file-state').hidden = false;
    try {
      if (ext === 'txt' || ext === 'md') fileText = await file.text();
      else if (ext === 'pdf') fileText = await readPdf(file);
      else if (ext === 'docx') fileText = await readDocx(file);
      else { meta.textContent = t('err.filetype'); fileText = ''; return; }
      fileName = name;
      meta.textContent = countWords(fileText) + ' ' + t('unit.words');
    } catch (e) { fileText = ''; meta.textContent = t('err.file'); }
  }

  /* ── humanizer ── */
  let tone = 'natural', hOut = '', hView = 'diff';
  function paintHuman() {
    const box = $('#h-out');
    if (!hOut) { box.innerHTML = '<p class="out-empty">' + esc(t('h.empty')) + '</p>'; return; }
    if (hView === 'final') { box.innerHTML = '<div class="final-text">' + esc(hOut) + '</div>'; return; }
    const parts = window.Engine.diffWords($('#in-human').value, hOut);
    box.innerHTML = '<div class="diff">' + parts.map(p =>
      p.t === '=' ? esc(p.v) : p.t === 'ins' ? '<ins>' + esc(p.v) + '</ins>' : '<del>' + esc(p.v) + '</del>'
    ).join('') + '</div>';
  }
  async function apiHumanize(text) {
    const base = (CFG.workerUrl || '').trim().replace(/\/$/, '');
    if (!base) return null;
    try {
      const r = await fetch(base + '/humanize', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ text: text, tone: tone, lang: lang })
      });
      if (!r.ok) return null;
      const j = await r.json();
      return j && j.text ? j.text : null;
    } catch (e) { return null; }
  }
  async function runHuman(btn) {
    const src = $('#in-human').value;
    if (!src.trim()) { $('#h-out').innerHTML = '<p class="out-empty" style="color:var(--rust)">' + esc(t('err.human.empty')) + '</p>'; return; }
    btn.classList.add('is-busy'); btn.disabled = true;
    try {
      const remote = await apiHumanize(src);
      const res = remote ? { text: remote, changes: 1, remote: true } : window.Engine.humanizeLocal(src, tone, lang);
      hOut = res.text;
      paintHuman();
      $('#copy-out').hidden = false;
      const note = $('#h-note');
      if (note) note.textContent = res.remote ? '' : t('h.local');
      if (!res.remote && res.changes === 0) {
        $('#h-out').innerHTML = '<p class="out-empty">' + esc(t('h.nochange')) + '</p>';
        hOut = src;
      }
    } finally { btn.classList.remove('is-busy'); btn.disabled = false; }
  }

  /* ── wiring ── */
  const SAMPLE_AR = 'في عالم اليوم، أصبح الذكاء الاصطناعي جزءًا أساسيًا من حياتنا اليومية. من المهم أن نلاحظ أن هذه التقنية تلعب دورًا مهمًا في تحسين الإنتاجية وتسهيل المهام. علاوة على ذلك، فإن استخدام الأدوات الذكية يساعد المؤسسات على تحقيق أهدافها بكفاءة أكبر. بالإضافة إلى ذلك، تساهم هذه الأدوات في تقليل الوقت والجهد المبذول في المهام المتكررة. من ناحية أخرى، يجب أن ندرك أن الاعتماد الكامل على هذه التقنيات قد يحمل بعض التحديات. في الختام، يمكن القول إن الذكاء الاصطناعي يمثل خطوة مهمة نحو مستقبل أكثر كفاءة، وأن التعامل معه بحكمة هو المفتاح لتحقيق أفضل النتائج.';
  const SAMPLE_EN = "In today's world, artificial intelligence has become an essential part of our daily lives. It is important to note that this technology plays a crucial role in improving productivity and streamlining tasks. Moreover, the use of intelligent tools helps organizations achieve their goals more efficiently. Furthermore, these tools contribute to reducing the time and effort spent on repetitive tasks. On the other hand, we must recognize that complete reliance on these technologies may present certain challenges. In conclusion, artificial intelligence represents a significant step toward a more efficient future, and handling it wisely is the key to achieving the best results.";

  function init() {
    applyLang(lang);
    initTabs(); initReveal(); initTopbar();
    $('#lang-btn').addEventListener('click', () => applyLang(lang === 'ar' ? 'en' : 'ar'));
    $('#in-text').addEventListener('input', countText);
    $('#in-code').addEventListener('input', countCode);
    $('#in-human').addEventListener('input', countHuman);
    $('#sample-text').addEventListener('click', () => {
      $('#in-text').value = lang === 'ar' ? SAMPLE_AR : SAMPLE_EN;
      countText(); document.querySelector('.tab[data-tab="text"]').click();
      runCheck($('#in-text').value, $('#run-text'));
    });
    $('#run-text').addEventListener('click', e => runCheck($('#in-text').value, e.currentTarget));
    $('#run-file').addEventListener('click', e => runCheck(fileText, e.currentTarget));
    $('#run-code').addEventListener('click', () => {
      const code = $('#in-code').value;
      if (!code.trim()) { setError(t('err.empty')); return; }
      renderCodeResult(window.Engine.analyzeCode(code));
    });
    const drop = $('#drop'), input = $('#file-input');
    drop.addEventListener('click', () => input.click());
    drop.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); } });
    ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
    ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
    drop.addEventListener('drop', e => { const f = e.dataTransfer.files[0]; if (f) handleFile(f); });
    input.addEventListener('change', e => { const f = e.target.files[0]; if (f) handleFile(f); });
    $('#file-clear').addEventListener('click', () => {
      fileText = ''; fileName = ''; input.value = ''; $('#file-state').hidden = true; setEmpty();
    });
    $$('.tone').forEach(b => b.addEventListener('click', () => {
      tone = b.dataset.tone;
      $$('.tone').forEach(x => x.classList.toggle('is-active', x === b));
    }));
    $('#run-human').addEventListener('click', e => runHuman(e.currentTarget));
    $$('.seg-btn').forEach(b => b.addEventListener('click', () => {
      hView = b.dataset.view;
      $$('.seg-btn').forEach(x => x.classList.toggle('is-active', x === b));
      paintHuman();
    }));
    $('#copy-out').addEventListener('click', async e => {
      try { await navigator.clipboard.writeText(hOut); e.currentTarget.textContent = t('copied');
        setTimeout(() => { e.currentTarget.textContent = t('btn.copy'); }, 1600); } catch (err) {}
    });
    if (location.hash === '#demo') {
      $('#in-text').value = lang === 'ar' ? SAMPLE_AR : SAMPLE_EN;
      countText(); runCheck($('#in-text').value, $('#run-text'));
      $('#in-human').value = lang === 'ar' ? SAMPLE_AR : SAMPLE_EN; countHuman();
      setTimeout(() => runHuman($('#run-human')), 400);
    }
    if (CFG.workerUrl && CFG.workerUrl.trim()) {
      fetch(CFG.workerUrl.trim().replace(/\/$/, '') + '/health').then(r => r.json())
        .then(j => { if (j && j.ok) { $('#status').dataset.state = 'live'; $('#status-text').textContent = t('status.live'); } })
        .catch(() => {});
    }
  }
  document.addEventListener('DOMContentLoaded', init);
})();

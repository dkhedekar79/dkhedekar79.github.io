'use strict';
/* Static plan content taken from the four plan documents (Road to 2028, supercurricular plan, GCSE revision plan, finance apprenticeships). */
const TRACKS={read:['Reading','#c8aef5'],course:['Courses','#63d5f5'],pythe:['Pythe','#ffa76a'],comp:['Competitions','#8fa6ff'],research:['Research','#f5d77a'],test:['Tests','#ff7b7b'],app:['Application','#7be3a6'],school:['School','#9494a0']};
/* id, due, track, title, detail, flag (hard = fixed date, proj = projected) */
const ROAD=[
['l1','2026-11-07','read','Start a reading log','One paragraph per book: the argument, one piece of evidence, where you disagree.'],
['r1','2026-11-30','read','Read Economics: The User\'s Guide (Ha-Joon Chang)','Introduces the schools of thought.'],
['p1','2026-11-30','pythe','Set one measurable 6-month goal for Pythe','Users, pilots or revenue. Write the number down.'],
['ge1','2026-12-20','school','First "where the model breaks" note','Take one GCSE Economics topic and find a real current case that does not fit the textbook.'],
['p2','2026-12-31','pythe','Interview 15 to 20 potential Pythe users','Write up what you learn in one page.'],
['r2','2027-01-15','read','Read The Undercover Economist (Tim Harford)','Keep it light around mocks.'],
['c1','2027-01-31','course','CORE Econ, The Economy: units 1 to 3','Free online. Work through the data exercises.'],
['p3','2027-01-31','pythe','Ship an MVP to a small pilot group','Track every signup from day one.'],
['e1','2027-01-31','comp','Choose the John Locke economics question','Pick a theme you can reuse (AI, productivity, labour markets).','proj'],
['c2','2027-02-28','course','CORE Econ: units 4 to 6',''],
['e2','2027-02-28','comp','Draft the John Locke essay (2,000 words)','Use real data from ONS, FRED or the World Bank. Add one chart.'],
['r3','2027-03-15','read','Read Freakonomics and write a critique','Which causal claims hold up? Good interview material.'],
['e3','2027-03-31','comp','Register for John Locke','Registration closed 31 March in 2026.','proj'],
['p4','2027-03-31','pythe','10 pilot users','Measured, not guessed.'],
['jl27','2027-04-10','comp','Submit John Locke 2027','Teacher critiques the draft first.','proj'],
['p5','2027-04-15','pythe','Write a 1-page "what we learned" memo','What surprised you? What would you change?'],
['g1','2027-06-18','school','Finish GCSEs: aim for 9s, Economics included','Nothing else matters from mid-April to the last exam.'],
['res27','2027-06-25','comp','Submit RES Young Economist 2027 (1,000 words)','Write it the week after the last exam. Free. No AI tools.','proj'],
['rs1','2027-07-15','research','Pick the research question and pull the data','AI exposure of UK jobs, or a Pythe pricing experiment.'],
['r4','2027-08-15','read','Read Good Economics for Hard Times',''],
['c3','2027-08-31','course','Yale Financial Markets (Shiller) on Coursera','Free to audit.'],
['t1','2027-08-31','test','Diagnostic SAT on Bluebook','Just to see the starting point.'],
['r5','2027-08-31','read','Read Thinking, Fast and Slow','The management side of E&M.'],
['p6','2027-08-31','pythe','Build a metrics dashboard','Weekly users, retention, anything revenue-related.'],
['mar27','2027-08-30','comp','Submit Marshall Society essay 2027 (1,500 words)','Cambridge. Results late September.','proj'],
['ld1','2027-09-30','app','Start or join the school economics society','Leadership counts, especially for Harvard.'],
['beo','2027-09-30','comp','Register for the British Economics Olympiad','Registration opened in September this year.','proj'],
['rs2','2027-09-30','research','First analysis run on the data','Even a rough chart. Share it with someone who will challenge it.'],
['smc','2027-10-06','comp','Senior Maths Challenge','Ask the school to enter you. A strong score leads to BMO1.','proj'],
['bmo1','2027-11-17','comp','British Mathematical Olympiad Round 1 (if qualified)','','proj'],
['ap2','2027-11-30','app','Plan B: apply for Year 12 insight weeks','Goldman Sachs, J.P. Morgan, Deutsche Bank, Bank of England.','proj'],
['rs3','2027-12-15','research','Full research draft (3,000 to 4,000 words)',''],
['r6','2027-12-31','read','Read Power and Progress (Acemoglu and Johnson)','Who gains from technology? Relevant to Pythe.'],
['p7','2027-12-31','pythe','100 weekly active Pythe users','A target, not a promise. Keep measuring either way.'],
['c4','2027-12-31','course','MIT OCW 14.01 problem sets (micro)','Also good TMUA practice.'],
['t2','2028-01-05','test','Start SAT prep: 8 to 10 weeks','Khan Academy and Bluebook practice tests.'],
['ld2','2028-01-31','app','Run a workshop or tutor younger students in Economics','Real impact on other people.'],
['r7','2028-02-29','read','Read The Innovator\'s Dilemma (Christensen)','The Management half of E&M.'],
['rs4','2028-02-29','research','Publish the research project','SSRN or a personal site. Consider it as an EPQ.'],
['t3','2028-02-18','test','Register for the 4 March SAT','Registration closes about two weeks before.','proj'],
['t4','2028-03-04','test','Sit the SAT','Anticipated College Board date.','proj'],
['e4','2028-03-31','comp','Register for John Locke 2028','','proj'],
['r8','2028-03-31','read','Read The Power of Creative Destruction','Innovation and growth. Ties to Pythe.'],
['rs5','2028-03-31','research','Email 3 economists whose work it builds on','One reply is worth more than a certificate.'],
['t5','2028-05-06','test','Retake the SAT if below 1520','Anticipated date. 3 June is the fallback.','proj'],
['jl28','2028-05-31','comp','Submit John Locke 2028','The entry that counts.','proj'],
['r9','2028-05-31','read','Read Capitalism and Freedom (Friedman) and argue against it',''],
['res28','2028-06-29','comp','Submit RES Young Economist 2028','The final falls in October, inside the application window.','proj'],
['p8','2028-06-30','pythe','First paying Pythe customer','Even £1 proves willingness to pay.'],
['ap1','2027-06-30','app','Plan B: pick A-levels that include Maths','Goldman and Deutsche (via Queen Mary) want an A in A-level Maths.'],
['ap3','2028-06-30','app','Plan B: register interest with Goldman, J.P. Morgan, Bank of England, GES','Apprenticeships run outside UCAS.','proj'],
['t6','2028-07-01','test','Start TARA prep (3 hours a week)','UAT-UK sample papers, then old TSA Section 1 papers. Timed.'],
['t7','2028-07-01','test','Start TMUA prep (3 hours a week)','Past papers, no calculator.'],
['a1','2028-07-31','app','Draft the UCAS personal statement','Written for the new question format.'],
['mar28','2028-08-30','comp','Submit Marshall Society essay 2028','Results late September, in time for interviews.','proj'],
['a2','2028-08-31','app','Draft Harvard Common App essays and activities list','Pythe, research and competitions first.'],
['ap4','2028-08-31','app','Plan B: write your CV and motivation answers','Lead with Pythe and the research project.'],
['p9','2028-08-31','pythe','Get an outside voice on Pythe','A pilot customer, mentor or investor quote.'],
['a3','2028-09-15','app','Ask teachers for references','UCAS reference plus two Harvard teacher recommendations.'],
['t8','2028-09-25','test','Register for TARA and TMUA','Registration closed 28 September this year.','proj'],
['a4','2028-09-30','app','Gather Harvard aid documents (CSS Profile, tax records)','Harvard code 3434. Parents do this part.'],
['p10','2028-09-30','pythe','Freeze the Pythe numbers you will quote','Use the same figures everywhere.'],
['ap5','2028-09-30','app','Plan B: practise the online tests','Numerical reasoning, situational judgement, recorded video interview.'],
['a5','2028-10-05','app','Mock interviews','Ideally with someone who studied economics.'],
['t9','2028-10-12','test','Sit TARA and TMUA','Test week was 12 to 16 October this year.','proj'],
['a6','2028-10-15','app','UCAS deadline for Oxford (6pm)','Fixed for years.','hard'],
['ap6','2028-10-31','app','Plan B: submit 2 to 3 apprenticeship applications','Goldman Sachs, J.P. Morgan, Bank of England or GES.','proj'],
['a7','2028-11-01','app','Harvard Restrictive Early Action deadline','Application plus CSS Profile and IDOC.','hard'],
['a8','2028-12-10','app','Oxford interviews','December. Exact dates announced later.','proj'],
['a9','2029-01-01','app','Harvard Regular Decision deadline','Aid forms due 1 February.','hard'],
['ap7','2029-03-15','app','Plan B: assessment centres','Roughly January to March.','proj'],
['ap8','2029-05-01','app','Decide: university or apprenticeship','Harvard reply date is 1 May. Never accept an apprenticeship you will not start.','proj']
];
const TG={a1:['oxford','lse'],a2:['harvard'],a3:['oxford','harvard'],a4:['harvard'],a5:['oxford'],a6:['oxford','lse'],a7:['harvard'],a8:['oxford'],a9:['harvard'],t1:['harvard'],t2:['harvard'],t3:['harvard'],t4:['harvard'],t5:['harvard'],t6:['oxford'],t7:['lse'],t8:['oxford','lse'],t9:['oxford','lse'],ld1:['harvard'],ld2:['harvard']};
const ROAD_PHASES=[
['2026-10-01','2027-04-15','Year 11 foundations','Build the habits: reading log, first Pythe users, CORE Econ. Practise one competition essay.','Do not start test prep yet or add new commitments.'],
['2027-04-16','2027-06-30','GCSE block','Revise. Do the RES blog the week after your last exam.','Everything else is paused or maintenance only.'],
['2027-07-01','2027-08-31','Summer build','The biggest free block before applying. Start the research project, push Pythe growth, finish reading, take the diagnostic SAT.','Do not let it drift: set weekly hours.'],
['2027-09-01','2028-02-29','Year 12 build','Maths competitions, the economics society, finish and publish the research, begin SAT prep.','Do not let A-levels slip for extras.'],
['2028-03-01','2028-06-30','Year 12 test season','SAT, John Locke, RES, first Pythe revenue. Then A-level exams.','Do not start application writing before July.'],
['2028-07-01','2028-10-15','Application sprint','TARA and TMUA prep, UCAS statement, Harvard essays, references, mock interviews.','Do not leave the aid paperwork to October.'],
['2028-10-16','2029-01-31','Decisions','Harvard REA, Oxford interviews, LSE deadline. Keep Pythe and the reading going.','Do not stop improving the evidence.']
];
/* GCSE timetable, summer 2027 (AQA, OCR, Edexcel, Eduqas as listed in the revision plan) */
const EXAMS=[
['2027-05-11','AM','Biology','Paper 1'],['2027-05-11','PM','Latin','Component 1: Language'],
['2027-05-12','AM','English Literature','Component 1: Modern and literary heritage texts'],
['2027-05-13','PM','Economics','Component 1: Introduction to economics'],
['2027-05-14','AM','Maths','Paper 1, non-calculator'],
['2027-05-17','AM','Chemistry','Paper 1'],
['2027-05-18','AM','Geography','Paper 1: Living with the physical environment'],['2027-05-18','PM','Latin','Component 2: Literature and Sources'],
['2027-05-19','AM','English Literature','Component 2: Poetry and Shakespeare'],
['2027-05-24','AM','English Language','Component 1: Communicating information and ideas'],
['2027-05-25','AM','Physics','Paper 1'],['2027-05-25','PM','Economics','Component 2: National and international economics'],
['2027-05-26','AM','French','Listening and Reading'],['2027-05-26','PM','Geography','Paper 2: Challenges in the human environment'],
['2027-05-27','AM','Maths','Paper 2, calculator'],
['2027-06-07','PM','Latin','Component 3: Literature Narratives'],
['2027-06-08','AM','English Language','Component 2: Exploring effects and impact'],['2027-06-08','PM','French','Writing'],
['2027-06-10','AM','Biology','Paper 2'],['2027-06-10','PM','Geography','Paper 3: Geographical applications'],
['2027-06-14','AM','Maths','Paper 3, calculator'],
['2027-06-15','AM','Chemistry','Paper 2'],
['2027-06-18','AM','Physics','Paper 2']
];
const SUBJECTS=[
['Maths','Edexcel',['Topics that lost most marks in mocks','Grade 8 and 9 topics: circle theorems, vectors, functions, iteration, algebraic proof, histograms']],
['Biology','AQA',['Ecology and required practical']],
['Chemistry','AQA',['Chemical analysis','Using resources']],
['Physics','AQA',['Magnetism and electromagnetism','Space']],
['English Literature','OCR',['Romeo and Juliet quote bank (25)','Modern text quote bank (20)']],
['English Language','OCR',['Component 1 non-fiction reading and writing']],
['Economics','OCR',['Component 1 content and every diagram','Component 2 policy and trade']],
['Geography','AQA',['Natural hazards','Resource management and option','Paper 3 pre-release']],
['French','AQA',['Higher vocabulary list in flashcards','Speaking: read-aloud, role-plays, photo card']],
['Latin','Eduqas',['Component 3 narrative set text']]
];
const REV_PERIODS=[
['Christmas holidays','2026-12-21','2027-01-03',20,'3 sessions of 75 min Mon to Fri, 2 on Saturday, Sunday off'],
['January to mid-February','2027-01-04','2027-02-14',10,'1 session Mon to Thu, Friday off, 2 each on Saturday and Sunday'],
['February half term','2027-02-15','2027-02-19',20,'3 sessions a day, Sunday off'],
['Late February to March','2027-02-22','2027-03-28',13,'Past-paper questions marked strictly'],
['Easter holidays','2027-03-29','2027-04-09',25,'4 sessions a day, mostly timed papers'],
['April to 7 May','2027-04-12','2027-05-09',17,'Second set of timed papers, then exam order'],
['Exams','2027-05-10','2027-06-18',0,'Revise for the next paper only']
];
const REV_PHASES=[
['Phase 1','21 Dec to 3 Jan','Learn the content the mocks did not test: Economics Component 1, Literature quote banks, Physics magnetism and space, Geography hazards and resources, Biology ecology, Chemistry analysis.'],
['Phase 2','4 Jan to 12 Feb','Finish all content and fix mock mistakes. Every spec topic at least amber by 12 Feb. Redo every lost mark in the returned mocks.'],
['Phase 3','22 Feb to 26 Mar','Switch from learning to scoring marks. Mostly past-paper questions, marked against the mark scheme. Start French speaking practice. Read the latest examiner report per subject.'],
['Phase 4','Easter, 29 Mar to 9 Apr','One complete timed set of every paper in all 10 subjects (24 written papers), plus a French speaking mock.'],
['Phase 5','12 Apr to 7 May','Second set of timed papers, then revise in exam order. Redo error-log questions, no new topics.']
];
const ROUTINE=['Every day: 20 min of flashcards across all subjects (Anki or similar).','Every session: 10 min recall from memory, about 45 min on the work, 10 to 15 min marking against the mark scheme and logging mistakes.','Friday evenings off in term time, one full day off a week in holidays, Christmas Eve to Boxing Day and New Year\'s Day off.','Missed sessions: do not make them up. Miss three or more in a week and the hours are too high, so drop a level.','During exams: at most one 60-minute evening session for the next paper only, no new content, early night before every paper.'];
const NINE=[
['Maths','Careless errors on easy questions and the last hard questions','Do every Higher paper, mark strictly, log every error. Grade 8 and 9 topics by topic from February.'],
['Biology, Chemistry, Physics','Exact mark-scheme wording, 6-mark answers, required practicals, maths skills','Learn definitions word for word. Write 6-markers as linked points. Memorise every Physics equation and Chemistry calculations.'],
['English Literature','A precise argument, analysis of method, context tied to the question','Quote bank per text. One timed essay a week from February, opening with a clear thesis.'],
['English Language','Analysis of effects, ambitious controlled writing','Timed reading answers. Keep 3 or 4 polished pieces to adapt. Proofread.'],
['Economics','Full chains of analysis and a supported judgement','Definitions word for word, diagrams automatic. Point, explanation, consequence, then a judgement that depends on circumstances.'],
['Geography','Detailed case-study facts and balanced 9-markers','One fact sheet per case study with figures. Know the fieldwork and Paper 3 pre-release in depth.'],
['French','Vocabulary range, translation accuracy, complex structures','Full Higher vocabulary in flashcards. Dictation and translation both ways weekly. Prepare speaking with a range of tenses.'],
['Latin','Exact translation, grammar and set-text knowledge','Defined Vocabulary List word perfect. Translate set texts from memory. One unseen a week.']
];
const WHAT_UNI=[
['Oxford E&M','TARA score, then interview. GCSEs and predictions only get you to the shortlist.','Supercurriculars feed the statement and interview talking points.'],
['LSE','Personal statement and predicted grades. No interview for most courses.','Wants engagement with economics beyond the syllabus.'],
['Harvard','A holistic read: academics, extracurriculars, essays, recommendations, alumni interview.','Impact and leadership count. A real project like Pythe matters far more than for UK universities.']
];
const PLAYBOOK=[
['Make Pythe real','10 pilot users by Mar 2027, 100 weekly active by Dec 2027, first paying customer (even £1) by mid-2028. Record numbers weekly.'],
['Publish original research','Post it publicly, then email two or three economists whose work it builds on. A reply is worth more than a certificate.'],
['Collect external validation','At least two distinctions a stranger verified: John Locke or RES shortlist, SMC gold, BMO1, BEO finalist, or an outside Pythe pilot.'],
['Lead and teach','Start the school economics society, run a workshop, tutor younger students. Harvard rewards impact on other people.']
];
const RESEARCH=[
['Which UK occupations are most exposed to generative AI, and are job postings changing?','ONS occupation data, job postings, published AI-exposure scores'],
['Do small firms that adopt AI tools grow faster?','ONS Business Insights survey (BICS), Companies House'],
['How do Pythe users respond to different price points? (strongest if Pythe has a few dozen users)','Pythe\'s own A/B test'],
['Did the April 2024 minimum wage rise change hours worked among young people?','ONS Labour Force Survey'],
['Has dynamic pricing at major events changed consumer welfare?','Scraped ticket prices']
];
const TESTS_INFO=[
['SAT','Harvard','Digital, 2h14, maths and reading/writing, out of 1600. Diagnostic Aug 2027, 8 to 10 weeks prep, sit 4 Mar 2028, retake May or June. Aim 1520+, plan for 1550+.'],
['TARA','Oxford E&M','Critical thinking (22 q, 40 min) plus problem solving (22 q, 40 min). No writing task for E&M. Scored 1.0 to 9.0. From Jul 2028: UAT-UK samples, then old TSA Section 1 papers, timed.'],
['TMUA','LSE Economics','Two multiple-choice maths papers, no calculator. From Jul 2028: past papers. Further Maths A-level helps a lot.']
];
const ESSAYS=[
['John Locke Institute','2,000 words','Register by 31 Mar, submit by 31 May. Most prestigious. Questions out in winter.'],
['RES Young Economist','1,000-word blog','Due about 29 Jun. Free, UK only. Shortlist presents at KPMG in October. AI tools banned.'],
['Marshall Society (Cambridge)','1,500 words','Due about 30 Aug. Results late September. Reuse the research project.']
];
const APPS=[
['Goldman Sachs','FICC & Equities, London','BSc Applied Finance, QMUL','AAA incl. A-level Maths (QMUL)','£30-35k*','Trading floor exposure. Hardest to get, estimated 1-2% acceptance.'],
['J.P. Morgan','Financial Services','BSc Applied Finance (Exeter) or MA Business (Heriot-Watt)','Min. BBB incl. STEM or business; GCSE Maths 6, English 5','Not published','Biggest bank in the world, large intake, real rotations.'],
['Deutsche Bank','Investment banking (Corporate Finance or FIC)','BSc Applied Finance, QMUL','AAA incl. Maths typical','Not published','A rare school-leaver route into corporate finance.'],
['Bank of England','Professional Economist or Financial Services, London or Leeds','Funded degree, partner varies','Check when 2029 opens','£27,000 London, £24,250 Leeds','Best economics fit: monetary and financial stability work.'],
['Government Economic Service','Economist degree apprenticeship','BSc Economics, Kent (online)','Check eligibility when 2029 opens','Civil Service band','A real economics degree plus 4 years as a government economist.'],
['PwC Flying Start','Business Accounting & Finance, Newcastle','BSc Newcastle with paid PwC placements','AAB; assessment Feb to Mar','Paid on placements','Goes through UCAS, so it uses one of your five choices.'],
['Deloitte BrightStart','Level 7 Audit & Assurance','ACA, no bachelor\'s degree','104 UCAS points','Not published','Fast route to chartered accountant. Ranked low because there is no degree.']
];
const APP_FAQ=[
'Keep Oxford, LSE and Harvard as Plan A. In autumn 2028 also apply to two or three apprenticeships: Goldman Sachs, J.P. Morgan, and the Bank of England or GES.',
'They run outside UCAS, so they do not use any of your five choices.',
'Deadlines clash: banks open Sep or Oct and close Oct to Dec. Write the applications in summer 2028 so autumn is not overloaded.',
'Assessment centres run Jan to Mar and offers follow in spring 2029, after you know Oxford (Jan) and Harvard early action (mid Dec). Harvard REA is not binding.',
'Do not accept and drop out. Ask the employer for a reply date and only accept an offer you intend to take up.'
];

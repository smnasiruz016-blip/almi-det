---
title: "AlmiDET — Complete Content Pack for RR-419"
subtitle: "beta-g · 28 Nov 2026 · original AlmiDET content · checked against the DET Question Guide (2026)"
---

# 1. Sources and frozen standard

- **Official source:** Duolingo English Test, *DET Question Guide (2026)*, read in full on 27 Nov 2026. Every count, time and rule below comes from it.
- **Live baseline:** the read-only export of the AlmiDET production bank, 27 Nov 2026: 250 items, 232 active, 130 audio clips in one paid OpenAI voice.
- **Standard:** the AlmiWorld product law. A model answer is an AlmiDET estimate, not an official Duolingo score. American spelling is used. Audio is pre-rendered with free Edge voices.
- **Machine copy:** `DET_RR419_content.json` is built from the same files as this document, by the same scripts, so the two cannot drift.

# 2. Gap Register (one register, stable IDs)

| ID | Task | What is wrong in the live product (evidence: 27 Nov export + 2026 guide) | Fix in this pack | Status |
|---|---|---|---|---|
| DET-01 | Model answers | 84 live writing/speaking items have no model answer (only the 6 Pack 1 items do); the importer skips live items as duplicates, so answers for them would be dropped | 168 answers for 84 live items (Part A); the importer must attach answers to live items | READY TO IMPLEMENT |
| DET-02 | Read and Select | Live shows grids of 8 words; the guide: one word at a time, Yes/No, 5 s, no answer = wrong, 15–18 per test | The 144 live words kept (72 real / 72 fake, all checked); format change only; "sceptical" → "skeptical" | READY TO IMPLEMENT |
| DET-03 | Fill in the Blanks | All 18 live items hide only 1–3 final letters; the guide: the second half of the word is missing | 18 live items re-split to the second-half rule (3 sentence wording fixes); +22 new | READY TO IMPLEMENT |
| DET-04 | Read and Complete | All 18 live passages have gaps in the first and/or last sentence; the guide: title, first and last sentences have none, gaps never next to each other, no proper nouns | 18 live passages replaced (same titles) + 7 new; every rule checked by script | READY TO IMPLEMENT |
| DET-05 | Listen and Type | Guidance tells learners small typos and missing punctuation are forgiven; the guide: spelling and punctuation count, the closer the higher | Guidance text fixed; +22 new sentences (Edge audio) | READY TO IMPLEMENT |
| DET-06 | Interactive Listening | Listen and Complete is dictation of exact words; the guide: 3–4 sentences about the scenario, a missing part each, the idea is scored, replayable. Only 3 of 12 live conversations are academic; the guide: every test has one student–student and one student–professor conversation | 36 Listen and Complete sentences for the 12 live items; +7 new academic conversations (4 student–student, 3 student–professor), so 5 + 5 exist | READY TO IMPLEMENT |
| DET-07 | Interactive Speaking | 10 single-topic sets of 4 questions; the guide: 1 set = 2 topics × 3–4 questions (6–8), 35 s each, adaptive | 5 two-topic sets from the 10 live topics; 20 easier questions for the adaptive path; US spelling | READY TO IMPLEMENT |
| DET-08 | Read, Then Speak | The question shows no bullet points; the guide tells learners to use the bullet points | Bullets for the 12 live prompts, each covered by the model answer | READY TO IMPLEMENT |
| DET-09 | Interactive Reading | Live sets have 2 × Complete the Sentences (one blank) and 1 × Highlight, in varying order, with 61–81-word texts; the guide: CtS with 3–10 blanks in the first half, then CtP (missing middle sentence), Highlight × 2, Identify the Idea, Title, in that order; at least one narrative and one expository text per test | 15 new passages (7 narrative, 8 expository; 5 per band), 133–162 words, 4–5 blanks; replaces the 18 live sets (kept inactive) | READY TO IMPLEMENT |
| DET-10 | Scoring criteria | Live rubric trait names differ from the guide (writing: content, discourse coherence, grammar, lexis; speaking adds fluency and pronunciation) | CC aligns every rater rubric to the official criteria names | READY TO IMPLEMENT |
| DET-11 | Audio | All 130 live clips use one paid OpenAI voice | Re-render with free Edge voices; two different voices in every conversation; new audio for LAT and IL | READY TO IMPLEMENT |
| DET-12 | Old task types | Read Aloud and Listen, Then Speak are not in the 2026 test | Keep as "extra practice", never inside a full test | READY TO IMPLEMENT |
| DET-14 | Site: score names | Site says the score has 4 integrated subscores Literacy, Comprehension, Conversation, Production (page title, sample card, FAQ, 5 code files); the guide: 4 subscores Listening, Speaking, Reading, Writing (10–160 each), overall = their average, rounded up to the next 0 or 5 | Every learner-visible place uses L/S/R/W and the official rounding rule | READY TO IMPLEMENT |
| DET-15 | Site: "unscored" | Site says Writing Sample and Speaking Sample go to universities unscored (13 places in code); the guide: both are scored with the writing / speaking criteria | Remove every "unscored" claim | READY TO IMPLEMENT |
| DET-16 | Site: task list | Home lists Read Aloud and Listen, Then Speak as real DET tasks; several descriptions are wrong (Read and Select grid, Interactive Listening "fill the gaps in what you hear", Interactive Writing "argue the other side", "at least 50 words", "100–130+ words") | Rewrite every task description from the guide in AlmiDET's own words; the 2 old tasks shown as extra practice | READY TO IMPLEMENT |
| DET-17 | Site: how the test works | No section on the test itself; the official site shows a 1-hour test (5 + 45 + 10 minutes) | Add a short, true "How the DET works" section | READY TO IMPLEMENT |
| DET-18 | Dashboard | No skill cards, gauge, target or progress | Lively, original dashboard: 4 skill cards (L/S/R/W ranges), a score gauge, target score and target date, progress bar; built as reusable parts for the other AlmiWorld products; real data only | READY TO IMPLEMENT |
| DET-19 | Spelling | UI uses British "Practise" (10 places) | American spelling across the UI | READY TO IMPLEMENT |
| DET-13 | Owner write path | IPv6 to Neon times out on the owner line; Node gives IPv4 only 250 ms (RR-418, 28 Nov) | The write script uses IPv4 only, inside its own process | READY TO IMPLEMENT |

# 3. Part A — Model answers for the live writing and speaking items


**How to read this file:** every item in this pack is already live in AlmiDET; this pack adds model answers only (three levels for writing, 130+ for speaking, as in Pack 1). The prompt and title of each item are copied from the live bank (export of 27 Nov 2026) and are not changed. Model answers are given at three levels: **130+**, **110** and **85**. These are AlmiDET estimates, not official Duolingo scores. The 85-level answers contain mistakes on purpose, and the notes name them. American spelling is used.

*Duolingo and the Duolingo English Test are trademarks of Duolingo, Inc. AlmiDET is not affiliated with Duolingo.*

---

## Part A — Write About the Photo (1 minute, no preparation)

*Task: describe the photo in writing. Use full sentences. In one minute, a strong answer is usually 40–60 words.*

## Photo 4 — The train platform

> *Photo: A train station platform with a train alongside it and people waiting near the edge.*

**130+ model:** A train has stopped beside a station platform, and several people are waiting near the edge. Some of them seem to be getting ready to board, while others are standing a little further back. The platform looks busy, so it is probably a weekday when many people are traveling to work or school.

**110 model:** A train is at the station, and some people are waiting on the platform. They are standing near the edge. Maybe they want to get on the train. The station looks busy.

**85 model (with mistakes on purpose):** Train is in station. Many people waiting near the train, they want go inside.

**Notes:** The 130+ answer adds reasons and guesses (*seem to be*, *probably*, *so it is probably a weekday*). The 110 answer is correct but uses short, simple sentences. The 85 answer has errors (*Train is in station*, *people waiting*, *want go*) and a comma splice.

## Photo 5 — The study desk

> *Photo: A desk by a window with a laptop, some books and a few personal items, lit by daylight.*

**130+ model:** This picture shows a desk next to a window, with a laptop, some books and a few personal items on it. Daylight is coming through the window and lighting up the whole desk. It looks like a quiet, comfortable place where someone could study or work from home for several hours.

**110 model:** There is a desk next to a window. On the desk, there is a laptop and some books. The sun is coming in, so the room is bright. It is a good place to study.

**85 model (with mistakes on purpose):** The desk have laptop and book. Sun is come from window. Is good for study.

**Notes:** The 130+ answer links details smoothly (*with a laptop…*, *coming through*, *where someone could…*). The 110 answer lists the same things in simple sentences. The 85 answer has errors (*desk have*, *Sun is come*, *Is good for study*).

## Photo 6 — The morning market

> *Photo: An outdoor market with stalls of fresh fruit and vegetables and people shopping among them.*

**130+ model:** This is an outdoor market with many stalls full of fresh fruit and vegetables. People are walking between the stalls and choosing what to buy. The colors of the produce are bright, and the market looks lively. It seems like a popular place for local people to do their shopping.

**110 model:** This is a market outside. There are many stalls with fruit and vegetables. People are walking around and buying food. The fruit looks fresh and colorful.

**85 model (with mistakes on purpose):** Is a market with many fruit and vegetable. People buying and walk there.

**Notes:** The 130+ answer uses varied verbs and a final guess (*choosing what to buy*, *seems like a popular place*). The 110 answer is accurate but plain. The 85 answer has errors (*Is a market*, *many fruit and vegetable*, *People buying and walk*).

## Photo 7 — The restaurant kitchen

> *Photo: A chef in a white uniform cooking over a stove in a busy restaurant kitchen.*

**130+ model:** A chef wearing a white uniform is cooking over a stove in a restaurant kitchen. The chef appears to be concentrating hard, perhaps because several orders are waiting. The kitchen looks busy and professional, and there is probably a lot of heat and noise in the kitchen during service.

**110 model:** A chef is cooking in a kitchen. The chef is wearing white clothes and is standing at the stove. The kitchen looks busy, like in a big restaurant.

**85 model (with mistakes on purpose):** Chef cook food in kitchen. He wear white clothes. Kitchen very busy.

**Notes:** The 130+ answer adds a reason and a guess about the scene (*appears to be concentrating*, *perhaps because…*). The 110 answer describes the main action simply. The 85 answer has errors (*Chef cook*, *He wear*, *Kitchen very busy*) and guesses the chef's gender without a reason.

## Photo 8 — The breakfast table

> *Photo: A table set with a breakfast spread of cooked food, bread and sliced fruit.*

**130+ model:** A table has been set with a large breakfast, including cooked food, bread and sliced fruit. Everything is arranged neatly, as if the meal has just been served. It looks like enough food for several people, so perhaps a family or a group of friends is about to sit down and eat together.

**110 model:** There is a big breakfast on the table. I can see cooked food, bread and some fruit. It looks delicious. Maybe a family will eat it together.

**85 model (with mistakes on purpose):** On table there is many food for breakfast. Bread and fruit is there. Look delicious.

**Notes:** The 130+ answer uses a passive and a clear guess (*has been set*, *as if the meal has just been served*). The 110 answer is clear but simple. The 85 answer has errors (*there is many food*, *Bread and fruit is*, *Look delicious*).

## Photo 9 — The parked bicycle

> *Photo: A bicycle leaning against a painted wall on a sunny day.*

**130+ model:** A bicycle is leaning against a painted wall on a sunny day. Nobody is riding it, so the owner has probably stopped somewhere nearby, maybe at a shop or a café. The strong sunlight and the colorful wall make the scene look calm and relaxed, like a quiet street in summer.

**110 model:** A bicycle is standing next to a colorful wall. It is sunny. Nobody is on the bicycle, so the owner is probably in a shop near the wall.

**85 model (with mistakes on purpose):** The bicycle stand on wall. Weather is sun. Nobody ride it.

**Notes:** The 130+ answer gives a guess with a reason and describes the mood (*has probably stopped*, *make the scene look calm*). The 110 answer gives the same facts more simply. The 85 answer has errors (*bicycle stand on wall*, *Weather is sun*, *Nobody ride it*).

## Photo 10 — The busy street

> *Photo: A crowded city street with many people walking during the day.*

**130+ model:** This photo shows a crowded city street during the day. A large number of people are walking in different directions, and the street looks very busy. It could be a popular shopping area or the center of a big city at lunchtime, when many people leave their offices at the same time.

**110 model:** This is a busy street in a city. There are a lot of people walking. It is daytime. Maybe it is a shopping street in the city center.

**85 model (with mistakes on purpose):** Street have many people. They are walk in city. Is very crowd.

**Notes:** The 130+ answer adds movement and a reasoned guess (*in different directions*, *when many people leave their offices*). The 110 answer is correct but basic. The 85 answer has errors (*Street have*, *are walk*, *Is very crowd*).

## Photo 11 — The airport terminal

> *Photo: Passengers walking with luggage through a large airport terminal.*

**130+ model:** Passengers are walking with their luggage through a large airport terminal. Some of them are pulling suitcases behind them, probably on their way to check in or to their gate. The building is wide and open, and the scene gives a feeling of movement, as everyone seems to be in a hurry.

**110 model:** People are walking in an airport with their bags. The airport is very big. They are going to their flights, and some of them look like they are in a hurry.

**85 model (with mistakes on purpose):** Many passenger in airport. They carry the luggages and walking fast.

**Notes:** The 130+ answer adds purpose and atmosphere (*probably on their way to check in*, *gives a feeling of movement*). The 110 answer covers the main points simply. The 85 answer has errors (*Many passenger*, *luggages*, *carry … and walking*).

## Photo 12 — The construction site

> *Photo: A large building under construction beside a tall crane, with scaffolding around it.*

**130+ model:** A large building is being constructed beside a tall crane, and there is scaffolding all around it. The building does not look finished yet, so the work will probably continue for many months. A project of this size might become an office block or an apartment building in the future.

**110 model:** Workers are building a big building. There is a tall crane next to it, and there is scaffolding around the building. It is not finished yet.

**85 model (with mistakes on purpose):** There is building not finish. A crane is very tall near of it.

**Notes:** The 130+ answer uses a passive and predicts the future (*is being constructed*, *will probably continue*, *might become*). The 110 answer is clear but short. The 85 answer has errors (*not finish*, *near of it*) and leaves out the scaffolding.

## Photo 13 — The night market

> *Photo: People eating and browsing food stalls at a busy street market in the evening.*

**130+ model:** People are eating and looking at food stalls in a busy street market in the evening. The stalls seem to be selling many different kinds of food, and the atmosphere looks friendly and lively. It is the kind of place where people go after work to relax, try new dishes and meet friends.

**110 model:** It is evening, and people are at a street market. They are eating and looking at the food stalls. The market is busy, and it looks like fun.

**85 model (with mistakes on purpose):** In night many people go market for eat. Is many food there.

**Notes:** The 130+ answer describes the atmosphere and why people go there (*the kind of place where people go after work*). The 110 answer describes the scene simply. The 85 answer has errors (*In night*, *go market for eat*, *Is many food*).

## Photo 14 — The station concourse

> *Photo: A large crowd of people inside the busy concourse of a railway station.*

**130+ model:** A large crowd of people is moving through the concourse of a busy railway station. Some are probably looking for their platform, while others are walking quickly toward the exits. Because there are so many people, this is likely to be the rush hour, when commuters are traveling to or from work.

**110 model:** There are a lot of people in a train station. They are walking in different directions. The station is very busy. It is probably rush hour.

**85 model (with mistakes on purpose):** Very much people in the station. They walking to the trains.

**Notes:** The 130+ answer contrasts groups and gives a reason (*Some are… while others…*, *Because there are so many people*). The 110 answer is accurate but simple. The 85 answer has errors (*Very much people*, *They walking*).

## Photo 15 — The dog in the park

> *Photo: A brown and white dog running across a grassy field in a park.*

**130+ model:** A brown and white dog is running across a grassy field in a park. It looks full of energy and seems to be enjoying itself. Perhaps its owner has just thrown a ball, and the dog is chasing it. The open space and green grass make it a perfect place for a dog to play.

**110 model:** A brown and white dog is running in a park. The grass is green. The dog looks happy and full of energy. Maybe it is playing with its owner.

**85 model (with mistakes on purpose):** The dog run on the grass. It brown and white. Dog is happy.

**Notes:** The 130+ answer adds a likely story (*Perhaps its owner has just thrown a ball*). The 110 answer is clear but plain. The 85 answer has errors (*The dog run*, *It brown and white*, *Dog is happy*).

## Photo 16 — The bus stop

> *Photo: A group of people standing and waiting at a bus stop beside the road.*

**130+ model:** A group of people are standing at a bus stop beside the road, waiting for their bus. Some of them may be going to work, while others might be heading to school or the shops. They are all looking in the same general direction, so the bus may be arriving soon.

**110 model:** Some people are waiting at a bus stop next to the road. They are waiting for the bus. Maybe they are going to work or to school.

**85 model (with mistakes on purpose):** People is waiting the bus. They stand near road.

**Notes:** The 130+ answer contrasts possible reasons and ends with a guess (*Some… while others…*, *the bus may be arriving soon*). The 110 answer gives the same ideas simply. The 85 answer has errors (*People is waiting*, *waiting the bus*, *near road*).

## Photo 17 — The market stall

> *Photo: A group of people gathered around a fruit and vegetable stall at an outdoor market.*

**130+ model:** Several people have gathered around a fruit and vegetable stall at an outdoor market. They seem to be looking closely at the produce before deciding what to buy. The stall appears popular, which suggests that the food is fresh or the prices are good. It is a typical scene at a local market.

**110 model:** A group of people are standing around a fruit and vegetable stall at a market. They are looking at the food. The stall looks popular.

**85 model (with mistakes on purpose):** Many people stand in front the stall. They looking fruits and vegetable.

**Notes:** The 130+ answer adds a reason for the scene (*which suggests that the food is fresh*). The 110 answer is accurate but simple. The 85 answer has errors (*in front the stall*, *They looking*, *fruits and vegetable*).

## Photo 18 — The classroom

> *Photo: Students sitting in a classroom while a teacher presents at the front.*

**130+ model:** Students are sitting in a classroom while a teacher presents something at the front. The students seem to be listening and paying attention, and some may be taking notes. It looks like an ordinary lesson, perhaps the beginning of a new topic, as the teacher is explaining something to the whole class.

**110 model:** This is a classroom. The students are sitting at their desks, and the teacher is standing at the front. The teacher is explaining something to them.

**85 model (with mistakes on purpose):** Students sit in class and teacher teach them. They are listen.

**Notes:** The 130+ answer adds what the students may be doing and a guess about the lesson (*some may be taking notes*, *perhaps the beginning of a new topic*). The 110 answer describes the main action simply. The 85 answer has errors (*teacher teach them*, *They are listen*).

## Photo 19 — The family in the kitchen

> *Photo: A family cooking together in a bright kitchen, preparing food at the counter.*

**130+ model:** A family is cooking together in a bright kitchen, preparing food at the counter. Everyone seems to have a job, and they look relaxed and happy to be working together. It might be a weekend or a holiday, when families have more time to make a special meal at home.

**110 model:** A family is cooking together in the kitchen. They are making food at the counter. The kitchen is bright, and they look happy.

**85 model (with mistakes on purpose):** Family cooking in kitchen. They make the food together and happy.

**Notes:** The 130+ answer adds mood and a reason (*Everyone seems to have a job*, *when families have more time*). The 110 answer is clear but short. The 85 answer has errors (*Family cooking in kitchen*, *together and happy*).

## Photo 20 — The modern kitchen

> *Photo: A modern kitchen with white cupboards, a marble island counter and appliances.*

**130+ model:** This is a modern kitchen with white cupboards, a marble island counter and several appliances. Everything looks very clean and tidy, and nobody is using the kitchen at the moment. The design is simple and bright, so it could be a photo for an advertisement or a new home that is for sale.

**110 model:** This is a modern kitchen. It has white cupboards and a big marble counter in the middle. It is very clean, and nobody is in the kitchen.

**85 model (with mistakes on purpose):** Kitchen is very modern and white. Have marble table and machines.

**Notes:** The 130+ answer adds a reasoned guess about the photo's purpose (*could be a photo for an advertisement*). The 110 answer describes the main features simply. The 85 answer has errors (*Have marble table*) and vague words (*machines* instead of *appliances*).

## Photo 21 — The child reading

> *Photo: A young girl sitting and reading an open book.*

**130+ model:** A young girl is sitting and reading an open book. She seems to be concentrating on the story and is not paying attention to anything around her. She may be reading at home or in a library. The scene is quiet and peaceful, and it shows how much she enjoys reading.

**110 model:** A young girl is sitting and reading a book. She looks very interested in the story. It is quiet, and she is enjoying her book.

**85 model (with mistakes on purpose):** Little girl read the book. She like reading very much.

**Notes:** The 130+ answer adds focus and a guess about the place (*is not paying attention to anything around her*, *may be reading at home or in a library*). The 110 answer is clear but simple. The 85 answer has errors (*girl read*, *She like*).

---

## Part B — Interactive Writing (30 seconds to prepare, 5 minutes for Part 1, 3 minutes for Part 2)

*Task: in Part 1, you write a response to a question. In Part 2, you get a follow-up question about the same topic and continue writing. A strong Part 1 answer is often 100–150 words; Part 2 is often 50–100 words.*

## Interactive Writing 3 — Working from home — preference and counter-case

> **Part 1:** Some people prefer working from home, while others prefer working in an office. Which do you prefer, and why? Give specific reasons and examples.
>
> **Part 2 (follow-up):** Now think about the opposite choice. Describe one real advantage of the option you did NOT pick, and suggest how someone could deal with the downside you mentioned in Part 1.

### 130+ model answer

**Part 1:** I prefer working from home, mainly because it saves me a great deal of time and energy. My commute to the office takes almost an hour each way, so working at home gives me two extra hours every day. I use that time to exercise in the morning and to cook proper meals instead of buying expensive lunches. I also find it easier to concentrate at home. In an open-plan office, I am often interrupted by phone calls and conversations, but at my own desk I can work on difficult tasks for long periods without distractions. The main downside, however, is that I sometimes feel isolated, because I do not see my colleagues in person and I miss the quick, informal chats that help solve problems.

**Part 2:** The biggest advantage of working in an office is real teamwork. When colleagues sit together, they can share ideas immediately and build stronger relationships. To deal with the isolation I mentioned, someone working from home could go into the office one or two days a week, or arrange regular video calls with teammates just to talk, not only to discuss tasks.

**Notes:** Part 1 gives a clear preference with two developed reasons and a specific example, then names a downside that Part 2 can use. Part 2 answers both questions and links back to Part 1 (*the isolation I mentioned*). Varied, accurate language (*a great deal of*, *without distractions*, *The main downside, however*).

### 110 model answer

**Part 1:** I prefer working from home because it saves a lot of time. My trip to the office takes almost one hour, so at home I have more time for exercise and cooking. I can also concentrate better at home, because the office is noisy and people often interrupt me. But sometimes I feel lonely, because I do not see my colleagues.

**Part 2:** The office is good for teamwork, because people can share ideas quickly. To feel less lonely, people can go to the office one or two days a week.

**Notes:** The ideas are clear and relevant, and both parts answer the question. The sentences are short and the vocabulary is simple (*a lot of*, *good for*), with less detail and fewer linking words than the 130+ answer.

### 85 model answer

**Part 1:** I like work from home. Because I not need go to office and is save time. In home is more quiet.

**Part 2:** Office is good for meet people.

**Notes:** The answer is very short and has errors: *like work*, *Because I not need go*, *is save time*, *In home*, *good for meet*. Part 2 does not deal with the downside from Part 1.

## Interactive Writing 4 — Schools and automation

> **Part 1:** As machines and software take over more jobs, should schools change what they teach? Explain what you think should change, or why it should not.
>
> **Part 2 (follow-up):** Whatever you argued, name one skill that will stay valuable regardless, and explain why machines are unlikely to replace it.

### 130+ model answer

**Part 1:** I believe schools should change what they teach, because many routine tasks that people once learned at school are now done better by machines. For example, students still spend hours memorizing facts that anyone can find in seconds online. That time would be better spent on skills that software cannot easily copy, such as solving unfamiliar problems, working in teams and judging whether information is reliable. Schools should also teach basic digital skills, including how to use new tools responsibly and how to check the answers they produce. This does not mean that traditional subjects like mathematics and history should disappear. Instead, they should be taught in a way that focuses on reasoning and understanding rather than repetition, so that students are prepared for jobs that may not exist yet.

**Part 2:** One skill that will stay valuable is the ability to understand and persuade other people. Whether a person is a nurse, a manager or a salesperson, they need to listen carefully, notice emotions and build trust. Machines can produce words, but people generally prefer to rely on another human when the decision is personal or important.

**Notes:** Part 1 takes a clear position, gives an example, adds what should change, and answers a possible objection (*This does not mean…*). Part 2 names one skill and explains why machines are unlikely to replace it. Academic vocabulary is used accurately (*routine tasks*, *reliable*, *reasoning*).

### 110 model answer

**Part 1:** I think schools should change what they teach. Today, computers can do many easy jobs, and students can find facts online in seconds. So schools should teach problem-solving, teamwork and how to check information. They should also teach students how to use new technology in a safe way. Old subjects like math are still important, but they should be taught differently.

**Part 2:** Communication will always be important. People like to talk to another person when they have a problem, and machines cannot understand feelings well.

**Notes:** The position and reasons are clear and relevant. The language is simpler (*easy jobs*, *in a safe way*), and the ideas are listed rather than developed with examples.

### 85 model answer

**Part 1:** Yes school must change. Because machine do many job now. Student need learn computer more.

**Part 2:** Talking with people is important skill.

**Notes:** The answer is short and has errors: *machine do many job*, *Student need learn*, *is important skill*. It gives no example and does not explain why machines cannot replace the skill.

## Interactive Writing 5 — Free-time hobby

> **Part 1:** Describe a hobby or activity you enjoy in your free time. What is it, and why do you find it enjoyable? Give specific details.
>
> **Part 2 (follow-up):** Now imagine recommending this hobby to a friend who has never tried it. What one piece of advice would you give a beginner, and what difficulty might they face at first?

### 130+ model answer

**Part 1:** In my free time, I really enjoy hiking in the hills near my city. Almost every Saturday morning, I pack some water, a sandwich and a light jacket, and I take the bus to the start of a trail. I find hiking enjoyable for several reasons. First, it is a great way to stay fit without the boredom of a gym. Second, being surrounded by trees and fresh air helps me forget the stress of my week at work. I usually leave my phone in my bag, so I can focus on the views and the sounds of nature. Finally, hiking has helped me make new friends, because I often join a local walking group, and we have long conversations while we walk.

**Part 2:** My most important advice for a beginner would be to start with short, easy trails and to wear comfortable shoes that have already been worn in. At first, they will probably find the uphill sections tiring and may feel sore the next day. However, if they hike regularly, their fitness will improve quickly, and longer routes will soon feel much easier.

**Notes:** Part 1 describes the hobby with concrete details and three clearly ordered reasons (*First*, *Second*, *Finally*). Part 2 gives one practical piece of advice and a realistic difficulty, then ends with encouragement. Natural, precise phrases (*worn in*, *uphill sections*).

### 110 model answer

**Part 1:** In my free time, I like hiking. On Saturdays, I take a bus to the hills near my city and walk for a few hours. I enjoy it because it keeps me fit and I can relax in nature. I also met new friends in a walking group, so now I hike with them.

**Part 2:** My advice is to start with short and easy trails. At first, it will be tiring, but it gets easier after a few weeks.

**Notes:** The answer is relevant and easy to follow, with a few details. It uses simpler language and develops the reasons less than the 130+ answer.

### 85 model answer

**Part 1:** My hobby is hiking. I go the mountain every week. Is very good for health and I am enjoy.

**Part 2:** Wear good shoe and drink water.

**Notes:** The answer is short and has errors: *go the mountain*, *Is very good*, *I am enjoy*, *good shoe*. Part 2 gives advice but does not mention a difficulty.

## Interactive Writing 6 — Eat in or eat out

> **Part 1:** Do you prefer eating at home or eating out at restaurants? Explain your preference with specific reasons and examples.
>
> **Part 2 (follow-up):** Think about the option you did not choose. Describe one situation in which that option would actually be the better choice, and explain why.

### 130+ model answer

**Part 1:** I generally prefer eating at home rather than going out to restaurants. The main reason is that cooking my own meals is much cheaper. A dinner for two in a restaurant can cost as much as a week of groceries, so eating at home allows me to save money for other things, such as travel. Another reason is health. When I cook, I know exactly what goes into my food, and I can use less salt, oil and sugar than most restaurants do. I also enjoy the process of cooking itself. After a long day, preparing a simple meal like vegetable soup or grilled fish helps me relax, and it is a nice way to spend time with my family in the kitchen.

**Part 2:** Eating out is clearly the better choice when you are celebrating a special occasion, such as a birthday or a graduation. In that situation, nobody has to spend hours cooking and cleaning, so everyone can relax and enjoy the event. A restaurant also offers dishes that would be difficult to make at home, which makes the occasion feel more memorable.

**Notes:** Part 1 gives a clear preference with three reasons (cost, health, enjoyment), each supported with a specific detail. Part 2 describes a realistic situation and explains why eating out is better then. Varied structures (*as much as*, *I know exactly what goes into*).

### 110 model answer

**Part 1:** I prefer eating at home. First, it is cheaper than a restaurant, so I can save money. Second, home food is healthier because I can use less oil and salt. I also like cooking, because it helps me relax after work, and I can cook with my family.

**Part 2:** Eating out is better for a birthday or a big celebration, because nobody needs to cook or clean, and everyone can enjoy the day.

**Notes:** The reasons are clear and relevant, with basic linking (*First*, *Second*). The vocabulary is simple, and there are fewer specific examples than in the 130+ answer.

### 85 model answer

**Part 1:** I like eat in home. Restaurant is very expensive and the food have much oil.

**Part 2:** Restaurant is good for birthday.

**Notes:** The answer is short and has errors: *like eat in home*, *Restaurant is very expensive* (no article), *the food have*. Part 2 does not explain why.

## Interactive Writing 7 — Getting around

> **Part 1:** How do you usually travel around your town or city — by car, public transport, bicycle, or on foot? Explain why you use this method.
>
> **Part 2 (follow-up):** Suppose your usual method were unavailable for a week. Which alternative would you use instead, and what problems might you face?

### 130+ model answer

**Part 1:** I usually travel around my city by public transport, especially the subway. I choose it mainly because it is fast and reliable. The roads in my city are often crowded, particularly during rush hour, so a trip that takes twenty minutes by subway can take almost an hour by car. Public transport is also much cheaper than driving, since I do not have to pay for fuel, insurance or parking. I buy a monthly pass, which means I can make as many trips as I want for a fixed price. In addition, I can use the travel time productively. While I am on the train, I often read a book, answer messages or listen to podcasts, which would be impossible if I were driving.

**Part 2:** If the subway were closed for a week, I would probably ride a bicycle instead, because my office is only about six kilometers from my home. The main problems would be the weather and safety. If it rained, I would arrive at work wet, and some of the busy roads near my home do not have proper bike lanes.

**Notes:** Part 1 names the method and gives three supported reasons (speed, cost, using the time well), with specific details (*twenty minutes*, *a monthly pass*). Part 2 chooses an alternative and names two realistic problems. Good use of conditionals (*would be impossible if I were driving*, *If it rained*).

### 110 model answer

**Part 1:** I usually take the subway in my city. It is faster than a car, because the roads are often full of traffic. It is also cheaper, because I only pay for a monthly pass. On the train, I can read or listen to music, so the time is not wasted.

**Part 2:** If the subway was closed, I would ride a bike. But it could be a problem if it rains, and some roads are not safe for bikes.

**Notes:** Both parts answer the questions with clear reasons. The sentences are simpler, and *If the subway was closed* is acceptable in conversation, though *were* is more formal.

### 85 model answer

**Part 1:** I go to work by bus. Bus is cheap and I not have car. Sometime is late.

**Part 2:** I will go by taxi but is expensive.

**Notes:** The answer is short and has errors: *Bus is cheap* (no article), *I not have car*, *Sometime is late*, *I will go* (should be *I would go*), *but is expensive*.

## Interactive Writing 8 — Spend or save

> **Part 1:** Some people save money carefully, while others prefer to spend on experiences now. Which approach is closer to yours, and why?
>
> **Part 2 (follow-up):** Describe one real benefit of the opposite approach, and explain a situation in which following it would be the wiser choice.

### 130+ model answer

**Part 1:** My approach is closer to saving money carefully. I try to put aside a fixed part of my income every month, before I spend anything on entertainment or shopping. I do this mainly because savings give me a feeling of security. A few years ago, my laptop broke suddenly, and because I had some money saved, I was able to replace it immediately without borrowing from anyone. Saving also helps me plan for bigger goals, such as further education or buying a home one day. That said, I am not completely strict. I still go out with friends and occasionally buy something I enjoy, but I usually compare prices first and think carefully about whether I really need it.

**Part 2:** The real benefit of spending on experiences is that they create memories that last much longer than most possessions. Following this approach is wiser when an opportunity may not come again, for example, a chance to travel with an elderly grandparent. In that case, the memory of the trip is worth far more than the money that would have stayed in the bank.

**Notes:** Part 1 states the approach and supports it with a personal example and a future goal, then adds balance (*That said*). Part 2 names a real benefit and a fitting situation. Precise vocabulary (*put aside*, *a feeling of security*, *possessions*).

### 110 model answer

**Part 1:** I usually save my money carefully. Every month, I put some money in my savings account before I spend anything. Saving makes me feel safe. For example, when my laptop broke, I could buy a new one quickly. But I still go out with my friends sometimes.

**Part 2:** Spending money on experiences gives you good memories. For example, if you have a chance to travel with your family, it is a good idea to spend the money.

**Notes:** The approach, reason and example are clear. The language is simpler (*makes me feel safe*, *good memories*), and the ideas are less developed.

### 85 model answer

**Part 1:** I am save money. Because future is important and maybe I need money for problem.

**Part 2:** Travel is make happy.

**Notes:** The answer is short and has errors: *I am save*, *future is important* (no article), *for problem*, *Travel is make happy*. Part 2 gives no situation.

## Interactive Writing 9 — Devices in class

> **Part 1:** Some schools give every student a tablet or laptop to use in class. Do you think this is a good idea? Give reasons and examples.
>
> **Part 2 (follow-up):** Think about the position you argued in Part 1. Describe the strongest objection someone could raise against it, and suggest one way a teacher could address that objection.

### 130+ model answer

**Part 1:** I think giving every student a tablet or laptop is a good idea, as long as teachers use the devices with a clear purpose. First, devices give students access to a huge range of resources, including videos, online libraries and interactive exercises, which can make difficult topics easier to understand. For example, a science class can watch a simulation of how the heart pumps blood instead of only looking at a picture in a textbook. Second, devices help students develop digital skills that they will need in almost every future job, such as writing documents, organizing information and working on shared projects. Finally, a school that provides devices for everyone creates more equality, because students from poorer families have the same tools as everyone else.

**Part 2:** The strongest objection is that devices can distract students, who may play games or check social media instead of listening to the lesson. A teacher could address this by using classroom software that limits which websites can be opened during lessons, and by asking students to close their screens completely during discussions.

**Notes:** Part 1 gives a clear, qualified position (*as long as…*) with three developed reasons and a subject-specific example. Part 2 states a realistic objection and gives two practical solutions. Accurate linking (*First*, *Second*, *Finally*) and precise vocabulary (*simulation*, *equality*).

### 110 model answer

**Part 1:** I think giving every student a laptop is a good idea. Students can find a lot of information online and watch videos that help them understand lessons. They can also learn computer skills that they will need for their jobs. And poor students get the same tools as rich students.

**Part 2:** Some people say laptops are distracting, because students play games in class. Teachers can block games and websites during lessons.

**Notes:** The position and reasons are clear and relevant. The answer gives fewer examples, and some words are informal (*rich students*, *poor students*).

### 85 model answer

**Part 1:** Yes is good idea. Student can learning more with computer and is more easy.

**Part 2:** Student can play game in class.

**Notes:** The answer is short and has errors: *Yes is good idea*, *can learning*, *is more easy*, *play game*. Part 2 gives an objection but no way to address it.

## Interactive Writing 10 — City or countryside

> **Part 1:** Is it better to raise a family in a big city or in the countryside? Explain your view with specific reasons.
>
> **Part 2 (follow-up):** Now argue the other side: give one strong advantage of the option you did not choose, and how a family might make up for what it lacks.

### 130+ model answer

**Part 1:** In my view, it is better to raise a family in the countryside. The most important reason is the environment. Children in rural areas breathe cleaner air and have much more space to play outside, which is good for both their physical and mental health. Instead of spending hours in front of screens, they can explore fields, ride bicycles and learn about animals and nature. Another advantage is safety. Smaller communities usually have less traffic and lower crime rates, so parents can feel more comfortable letting their children walk to school or visit friends alone. Finally, housing is generally cheaper outside big cities, so a family can afford a larger home with a garden instead of a small apartment.

**Part 2:** A strong advantage of the city is access to services, especially good schools, hospitals and activities such as music lessons or sports clubs. A family in the countryside could make up for this by planning regular trips to a nearby city and by using online courses to give their children opportunities that are not available locally.

**Notes:** Part 1 gives a clear view and three reasons (environment, safety, housing), each with supporting detail. Part 2 argues the other side fairly and suggests a practical solution. Varied, accurate vocabulary (*rural areas*, *lower crime rates*).

### 110 model answer

**Part 1:** I think the countryside is better for a family. The air is cleaner, and children have more space to play outside. It is also safer, because there are fewer cars and less crime. Houses are cheaper too, so families can have a bigger home with a garden.

**Part 2:** The city has better schools and hospitals. A family in the countryside can visit the city sometimes and use online classes.

**Notes:** The view and reasons are clear and well organized. The sentences are short, and there is less explanation of why each point matters.

### 85 model answer

**Part 1:** Countryside is more better. Is quiet and the air are clean. Children happy there.

**Part 2:** City have good school.

**Notes:** The answer is short and has errors: *more better*, *Is quiet*, *the air are clean*, *Children happy*, *City have good school*. Part 2 does not say how a family could make up for it.

## Interactive Writing 11 — Best way to learn a language

> **Part 1:** What do you think is the most effective way to learn a new language? Explain your reasoning with examples.
>
> **Part 2 (follow-up):** Some people would disagree with your method. Give one reasonable objection to it, and explain how you would respond to that objection.

### 130+ model answer

**Part 1:** I think the most effective way to learn a new language is to use it in real communication as early and as often as possible. Many learners spend years studying grammar rules and vocabulary lists, but they still feel nervous when they have to speak. In my experience, progress comes much faster when the language is used for real purposes. For example, when I started learning English, I joined an online conversation group and began watching series with English subtitles. At first, I understood very little, but after a few months I could follow conversations and express my opinions. Real communication forces you to remember useful words, and it shows you how people actually speak, which textbooks often fail to do.

**Part 2:** A reasonable objection is that speaking too early can cause learners to repeat mistakes until they become habits. I would respond that this risk is real but manageable. Learners should combine conversation with some regular study and ask a teacher or a fluent friend to correct their most common errors, so that practice and accuracy develop together.

**Notes:** Part 1 states a clear method, contrasts it with a common approach, and supports it with a personal example and a reason. Part 2 gives a fair objection and a balanced response. Strong cohesion (*In my experience*, *At first*, *which textbooks often fail to do*).

### 110 model answer

**Part 1:** I think the best way to learn a language is to speak it as much as possible. Many people study grammar for years but are afraid to speak. When I learned English, I joined an online conversation group and watched shows in English. After a few months, I could understand more.

**Part 2:** Some people say speaking early makes you repeat mistakes. I think you should also study a little and ask a teacher to correct you.

**Notes:** The method, example and response are clear. The language is simpler, and the reasons are explained less fully than in the 130+ answer.

### 85 model answer

**Part 1:** Best way is watch movie and talk with people. I learn English with movie and is help me.

**Part 2:** Some people say grammar is more important.

**Notes:** The answer is short and has errors: *Best way is watch movie*, *I learn* (should be past), *is help me*. Part 2 gives an objection but no response.

## Interactive Writing 12 — Social media and communication

> **Part 1:** Has social media done more good or more harm to the way people communicate? Explain your view with specific examples.
>
> **Part 2 (follow-up):** Suppose you had to defend the opposite conclusion. Give the single strongest point for that side, and one way to address its main weakness.

### 130+ model answer

**Part 1:** Overall, I believe social media has done more harm than good to the way people communicate. Although it allows us to contact friends instantly, it has made much of our communication shallow. Many people now send short comments and emojis instead of having real conversations, and they feel pressure to show only the best parts of their lives. Social media has also made disagreements more aggressive. Because people cannot see each other's faces, they often write things online that they would never say in person, and public arguments can quickly turn into insults. Finally, constant notifications make it harder to focus on the people around us. It is now common to see friends at the same table looking at their phones instead of talking to each other.

**Part 2:** The strongest point for the other side is that social media helps people stay connected across long distances. Families separated by migration can share photos and talk every day. Its main weakness, shallow communication, could be addressed by using these platforms for regular video calls and private group chats rather than only public posts.

**Notes:** Part 1 takes a clear position and supports it with three specific effects, each with an example. Part 2 defends the other side with its strongest point and a practical fix. Accurate, varied language (*shallow*, *turn into insults*, *constant notifications*).

### 110 model answer

**Part 1:** I think social media has done more harm. People send short messages and emojis, but they do not have real conversations. Also, people are often rude online because they cannot see each other. And when friends meet, they look at their phones instead of talking.

**Part 2:** The best point for social media is that families in different countries can talk every day. They should use video calls more than short posts.

**Notes:** The position and reasons are clear and relevant. The sentences are short and some begin with *And*, which is acceptable but less formal.

### 85 model answer

**Part 1:** Social media is bad. People always look phone and not talk. Many people fight in internet.

**Part 2:** Is good for talk with family.

**Notes:** The answer is short and has errors: *look phone*, *not talk*, *in internet*, *Is good for talk*. Part 2 does not deal with the weakness.

## Interactive Writing 13 — Online university study

> **Part 1:** Universities increasingly offer courses fully online. Do the benefits of online study outweigh the drawbacks for most students? Argue your position.
>
> **Part 2 (follow-up):** Suppose the conclusion you reached in Part 1 became the policy for all university courses. Which single group of students would be most disadvantaged, and what one measure would you add to protect them?

### 130+ model answer

**Part 1:** In my opinion, the benefits of online study outweigh the drawbacks for most students. The greatest advantage is flexibility. Many students today have part-time jobs or family responsibilities, and online courses allow them to study at times that suit them, instead of attending fixed classes on campus. Online study is also often cheaper, because students do not have to pay for transport or move to an expensive city. In addition, recorded lectures can be watched more than once, which helps students who need more time to understand complex material. Of course, online learning has drawbacks, such as less face-to-face contact with professors and classmates. However, video seminars and discussion forums can reduce this problem, so it does not cancel out the main benefits.

**Part 2:** If all courses moved online, students without a reliable internet connection or a suitable computer would be most disadvantaged, especially those from low-income families. To protect them, universities should provide free laptops and internet support, and keep campus study rooms open where these students can study and take part in online classes properly.

**Notes:** Part 1 argues a clear position with three benefits, then admits a drawback and explains why it does not change the conclusion. Part 2 names one specific group and one practical measure. Academic style (*outweigh*, *cancel out*, *disadvantaged*).

### 110 model answer

**Part 1:** I think online study has more benefits than problems. Students can study when they want, which is good for people with jobs or families. It is also cheaper, because they do not need to travel. They can watch lectures again. The problem is less contact with teachers, but video meetings can help.

**Part 2:** Students without good internet or computers would have problems. Universities should give them free laptops and open study rooms.

**Notes:** The argument is clear and covers the main points. The language is simpler (*has more benefits than problems*), and the ideas are listed rather than fully developed.

### 85 model answer

**Part 1:** Online study is good because is cheap and easy. But some student not like it.

**Part 2:** Poor student have problem with internet.

**Notes:** The answer is short and has errors: *because is cheap*, *some student not like it*, *Poor student have problem*. Part 2 gives no measure to protect the group.

## Interactive Writing 14 — Who reduces pollution

> **Part 1:** Who bears more responsibility for reducing pollution — individuals or governments? Defend your answer with clear reasoning.
>
> **Part 2 (follow-up):** Grant that the other actor also matters. Explain the most important thing that actor should do, and one obstacle to achieving it.

### 130+ model answer

**Part 1:** I believe governments bear more responsibility for reducing pollution than individuals. The main reason is scale. A single person can recycle or cycle to work, but the largest sources of pollution, such as factories, power stations and transport systems, can only be changed through laws and large investments. For example, a government can require factories to reduce emissions, or it can build efficient public transport so that fewer people need cars. Governments also control taxes and incentives. If they make clean energy cheaper and pollution more expensive, millions of people and businesses will change their behavior at the same time. Individual action matters, but without strong government policy, it is unlikely to solve such a large problem.

**Part 2:** The most important thing individuals should do is reduce their everyday energy use, for example by using public transport and wasting less electricity at home. The main obstacle is convenience. Driving or using air conditioning all day is easier and more comfortable, so many people will not change their habits unless greener choices become simple and affordable.

**Notes:** Part 1 defends a clear position with the main reason (scale), two examples of government action and a reasoned conclusion. Part 2 accepts the other side, names one action and one obstacle. Precise vocabulary (*emissions*, *incentives*, *policy*).

### 110 model answer

**Part 1:** I think governments have more responsibility. One person can recycle, but factories and cars cause most of the pollution. Governments can make laws to control factories and build better public transport. They can also make clean energy cheaper, so more people will use it.

**Part 2:** People should use less energy, for example by taking the bus. The problem is that driving is easier, so many people do not want to change.

**Notes:** The position and reasons are clear and relevant. The language is simpler, and there is less explanation of how each action works.

### 85 model answer

**Part 1:** Government is more important. Because government can make the rule for factory.

**Part 2:** People must recycle but they are lazy.

**Notes:** The answer is short and has errors: *Government is more important* (no article), *Because government…* (sentence fragment), *the rule for factory*. The ideas are not explained.

---

## Part C — Writing Sample (30 seconds to prepare, 5 minutes)

*Task: write about the topic for 5 minutes. A strong answer is often 120–180 words.*

## Writing Sample 3 — One skill every student should learn

> **Describe one skill you believe every student should learn before finishing school. Explain why it matters and how schools could teach it effectively.**

### 130+ model answer

I believe every student should learn how to manage money before finishing school. Many young people leave school knowing how to solve equations but not how to make a budget, compare loans or read a pay stub. As a result, some of them quickly fall into debt when they get their first credit card or rent their first apartment. Basic financial skills would help them avoid these mistakes and make better decisions throughout their lives. Schools could teach this skill effectively by making it practical rather than theoretical. For example, students could plan a monthly budget for an imaginary job, compare real phone contracts, or calculate how much a small loan really costs after interest. Teachers could also invite local bank staff or business owners to share real experiences. If students practice with realistic situations, they will be far more confident when they have to manage their own money.

**Notes:** a clear choice, a reason with a real-life consequence, and specific, practical teaching ideas; strong cohesion (*As a result*, *For example*, *If students practice…*) and precise vocabulary (*pay stub*, *interest*, *fall into debt*).

### 110 model answer

I think every student should learn how to manage money. Many young people finish school, but they do not know how to make a budget. When they get their first job or rent an apartment, they can get into debt. Schools can teach this in a practical way. For example, students can plan a budget for one month or compare phone contracts. Teachers can also invite people from banks to talk to the class. This will help students when they become adults.

**Notes:** a clear, organized answer with examples; accurate but simpler language and less development.

### 85 model answer

Student must learn about money. Because many people have problem with money when they are adult. School can teach this in math class and is very useful.

**Notes:** very short; errors (*Student must learn*, *Because many people…* as a sentence fragment, *have problem*, *and is very useful*), and it gives no real method.

## Writing Sample 4 — A challenge you overcame

> **Describe a challenge you overcame. What was the challenge, what did you do, and what did you learn from it?**

### 130+ model answer

One challenge I overcame was my fear of speaking in public. At school, I was so nervous that my voice shook whenever I had to give a presentation, and I sometimes forgot what I wanted to say. When I started university, I realized that this fear would hold me back, because many of my courses required group presentations. I decided to face the problem step by step. First, I joined a small speaking club where members practiced short talks every week. I also began rehearsing my presentations in front of a mirror and recording myself on my phone, which helped me notice that I spoke far too quickly. After a few months, I felt much calmer, and I even volunteered to present our final group project. From this experience, I learned that confidence is not something you are born with; it is a skill that grows through regular practice.

**Notes:** a clear story (the problem, the steps taken, the result) and a thoughtful lesson; good sequencing (*First*, *also*, *After a few months*) and natural phrases (*hold me back*, *step by step*).

### 110 model answer

A challenge I had was speaking in front of people. At school, I was very nervous when I gave presentations, and I often forgot my words. At university, I had to give many presentations, so I decided to change. I joined a speaking club and practiced every week. I also recorded myself on my phone. After some months, I felt more confident. I learned that practice can help you become more confident.

**Notes:** the story is complete and easy to follow; the language is simpler and the lesson is less developed.

### 85 model answer

My challenge was speak English. I was very shy and not talk in class. Now I practice every day and is more better.

**Notes:** very short; errors (*was speak*, *not talk*, *is more better*), and the steps and the lesson are not explained.

## Writing Sample 5 — Too reliant on smartphones?

> **Do you agree that people rely too much on smartphones today? Explain your position with examples.**

### 130+ model answer

I agree that many people rely too much on smartphones today. Of course, phones are extremely useful. They help us navigate, pay bills and stay in touch with family. However, the problem begins when we cannot function without them. For example, many people now feel anxious if they leave their phone at home for even an hour, and some cannot find their way around their own city without a map app. Smartphones also affect our attention. Because notifications arrive constantly, it has become harder to read a book or have a long conversation without checking a screen. In restaurants, it is common to see friends sitting together in silence, each looking at a phone. I do not think we should stop using smartphones, but we should set limits, such as turning off notifications during meals or keeping phones out of the bedroom at night.

**Notes:** a clear position that first admits the benefits, then supports the argument with two specific effects and ends with practical limits; varied vocabulary (*function without them*, *constantly*, *set limits*).

### 110 model answer

I agree that people use smartphones too much. Phones are useful for maps, payments and talking to family. But many people cannot live without them. For example, some people feel worried when they forget their phone at home. Also, people look at their phones in restaurants instead of talking to their friends. I think we should use phones less, for example by turning them off during meals.

**Notes:** a clear opinion with relevant examples; simpler sentences and fewer linking words than the 130+ answer.

### 85 model answer

Yes I agree. People use the phone all time, in bus and in home. Is not good for eyes and for family.

**Notes:** very short; errors (*all time*, *in bus*, *in home*, *Is not good*), and there are no developed examples.

## Writing Sample 6 — A special place

> **Describe a place that is special to you. Explain where it is, what it is like, and why it matters to you.**

### 130+ model answer

A place that is special to me is a small lake about an hour outside my hometown. My grandparents had a simple wooden house near the water, and I spent most of my childhood summers there. The lake is surrounded by tall pine trees, and in the early morning the water is so still that it reflects the sky like a mirror. During the day, my cousins and I used to swim, fish and build small boats out of branches, while in the evenings the whole family sat outside and talked until it got dark. This place matters to me because it reminds me of a time when life felt slow and safe. My grandparents are older now and have sold the house, but I still visit the lake whenever I can. Standing by the water always makes me feel calm and connected to my family.

**Notes:** a vivid description (location, sights, activities) and a clear explanation of why the place matters; descriptive language (*still*, *reflects the sky like a mirror*) and a reflective ending.

### 110 model answer

A special place for me is a lake near my hometown. My grandparents had a small house there, and I went there every summer when I was a child. There are many trees around the lake, and the water is very clean. I swam and fished with my cousins every day. This place is special because it reminds me of my happy childhood and my family. I still visit it when I can.

**Notes:** the description and reason are clear; the vocabulary is simpler and there is less detail.

### 85 model answer

My special place is my grandmother house. Is in village and very quiet. I go there in holiday and I am happy.

**Notes:** very short; errors (*grandmother house*, *Is in village*, *in holiday*), and it does not really explain why the place matters.

## Writing Sample 7 — Someone who influenced you

> **Write about a person who has influenced your life. Who are they, and what have they taught you?**

### 130+ model answer

The person who has influenced my life the most is my high school chemistry teacher, Mr. Ortiz. Before I joined his class, I thought science was boring and far too difficult for me. However, he had a special talent for making complex ideas simple. He often used everyday examples, such as explaining chemical reactions by cooking in front of the class, and he never made students feel stupid for asking questions. More importantly, he taught me the value of patience and hard work. When I failed my first test, he stayed after school to help me understand my mistakes and encouraged me to try again instead of giving up. By the end of the year, chemistry had become my favorite subject, and I later chose to study pharmacy. Because of him, I learned that a good teacher can change not only what you know, but also what you believe you can achieve.

**Notes:** a specific person, examples of what made them special, a personal turning point and a clear lesson; strong cohesion (*However*, *More importantly*, *By the end of the year*).

### 110 model answer

The person who influenced me most is my chemistry teacher in high school. Before his class, I thought science was boring and difficult. But he explained everything in an easy way and used examples from daily life. When I failed a test, he helped me after school. Because of him, I started to love chemistry, and now I want to study pharmacy. He taught me to work hard and never give up.

**Notes:** the person, the examples and the lesson are clear; the language is simpler and the ideas are less developed.

### 85 model answer

My father influence me very much. He is work hard every day and he teach me be honest. I want be like him.

**Notes:** very short; errors (*influence me*, *He is work*, *teach me be honest*, *want be*), and there are no examples.

## Writing Sample 8 — A five-year goal

> **What is a goal you hope to achieve in the next five years? Explain the goal and the steps you will take to reach it.**

### 130+ model answer

One goal I hope to achieve in the next five years is to become a qualified software developer. I have always enjoyed solving problems, and I believe this career would allow me to build useful tools while earning a stable income. To reach this goal, I have planned several steps. First, I will complete an online programming course this year and spend at least an hour every evening practicing. Next, I will build a few small projects, such as a budgeting app and a website for a local business, so that I have a portfolio to show employers. After that, I plan to apply for internships, because real work experience is often more valuable than certificates alone. Finally, I will keep improving my English, since most technical documentation and many job interviews are in English. Although the path will not be easy, I am confident that steady effort will help me succeed.

**Notes:** a clear goal with a reason, and a well-ordered plan of steps (*First*, *Next*, *After that*, *Finally*); realistic detail (*a portfolio*, *internships*, *technical documentation*).

### 110 model answer

In the next five years, I want to become a software developer. I like solving problems, and this job has a good salary. First, I will finish an online programming course and practice every day. Then I will make some small projects to show to companies. After that, I will look for an internship to get experience. I will also improve my English. I know it will be hard, but I will try my best.

**Notes:** the goal and steps are clear and in order; the language is simpler and the reasons are short.

### 85 model answer

My goal is buy a house. I will work hard and save money every month. I think in five year I can do it.

**Notes:** very short; errors (*is buy*, *in five year*), and the steps are not explained.

## Writing Sample 9 — Choose a career early?

> **Some people believe students should choose their career path early; others think they should keep their options open. Which do you agree with, and why?**

### 130+ model answer

I believe students should keep their options open rather than choose a career path too early. At the age of sixteen or seventeen, most young people have very little experience of the working world. They may choose a career because their parents want it or because it seems well paid, without really knowing whether it suits their interests and abilities. If they make the wrong choice, they may waste years studying a subject they do not enjoy. Keeping options open allows students to try different subjects, take part-time jobs and discover what they are truly good at. For example, a friend of mine started university in engineering but later discovered a passion for teaching after volunteering at a summer camp. That said, students should still think about their future and develop general skills, such as communication and problem-solving, which will be useful in any career they eventually choose.

**Notes:** a clear position supported by reasons, a consequence, a personal example and a balanced final point; precise vocabulary (*suits their interests and abilities*, *passion*, *eventually*).

### 110 model answer

I think students should keep their options open. Young students do not know much about jobs. Sometimes they choose a career because their parents want it. If they choose wrong, they can waste many years. It is better to try different subjects and part-time jobs first. For example, my friend studied engineering, but later he found that he loved teaching. So students should not decide too early.

**Notes:** a clear opinion with an example; the language is simpler (*choose wrong*) and the argument is less developed.

### 85 model answer

I think student must choose early. Because if they choose early they can study more and get good job.

**Notes:** very short; errors (*student must choose*, *Because…* as a sentence fragment, *get good job*), and there is only one undeveloped reason.

## Writing Sample 10 — Free public transport

> **Should public transport be free for everyone? Give your opinion and support it with clear reasons.**

### 130+ model answer

In my opinion, public transport should be free for everyone, although it would require careful planning. The first reason is the environment. If buses and trains were free, many people would leave their cars at home, which would reduce traffic, air pollution and carbon emissions in busy cities. The second reason is fairness. Low-income workers often spend a large part of their wages on travel, and free transport would give them easier access to jobs, education and healthcare. Some cities have already tried this idea, and they have reported more passengers using public transport. Of course, someone has to pay for it, so the cost would have to come from taxes, for example from higher parking fees or charges on drivers entering the city center. Overall, I believe the benefits to society would be greater than the cost.

**Notes:** a clear opinion with two developed reasons, a real-world reference, and a direct answer to the cost objection; accurate vocabulary (*carbon emissions*, *access to*, *charges*).

### 110 model answer

I think public transport should be free. If buses and trains were free, more people would use them and leave their cars at home. This would mean less traffic and less pollution. It would also help poor people, because they spend a lot of money on travel. The government would need to pay for it with taxes, but I think it is worth it.

**Notes:** a clear opinion with relevant reasons; the language is simpler and the cost question is answered only briefly.

### 85 model answer

Yes, transport must be free. Many people have not money for bus. And is good for environment.

**Notes:** very short; errors (*have not money*, *And is good*, *for environment*), and the reasons are not developed.

## Writing Sample 11 — Studying abroad and culture

> **Some argue that studying abroad is the best way to understand another culture. To what extent do you agree?**

### 130+ model answer

I largely agree that studying abroad is one of the best ways to understand another culture, but I do not think it is the only way. When students live in another country, they experience its culture every day, not just through books or films. They learn how people greet each other, what they eat, how they celebrate holidays and how they solve everyday problems. For example, sharing an apartment with local students can teach someone more about social customs in a month than a whole course could. However, simply being abroad is not enough. Some international students spend most of their time with people from their own country and never really connect with local life. Furthermore, people can also learn a great deal about other cultures at home, by learning the language, making friends from different backgrounds or volunteering with international communities. So studying abroad is powerful, but only if students make the effort to engage.

**Notes:** a qualified position (*largely agree… but*) with a specific example, a counterargument and alternatives; strong cohesion (*However*, *Furthermore*, *So*) and precise vocabulary (*social customs*, *engage*).

### 110 model answer

I mostly agree that studying abroad helps people understand another culture. When students live in a new country, they see the culture every day. They learn about food, holidays and how people talk. But some students only spend time with people from their own country, so they do not learn much. People can also learn about other cultures at home, for example by learning a language or making foreign friends.

**Notes:** a clear, balanced answer; the language is simpler and the examples are less developed.

### 85 model answer

I agree. When you go other country you see the culture and the people. Is very good experience for student.

**Notes:** very short; errors (*go other country*, *Is very good experience*, *for student*), and there is no counterargument.

## Writing Sample 12 — Libraries or school technology

> **Governments should invest more in public libraries than in new technology for schools. Do you agree or disagree?**

### 130+ model answer

I disagree that governments should invest more in public libraries than in new technology for schools, although I think both are important. Schools are where almost every child spends several hours a day, so investment there reaches the largest number of young people. Modern technology, such as computers, fast internet and interactive learning software, prepares students for a world in which nearly every job requires digital skills. Without it, children from poorer families may fall behind those who have devices at home. Libraries, on the other hand, serve the whole community and provide free books and quiet study spaces, which are valuable. However, many libraries now offer digital resources as well, so the two goals are not completely separate. In my view, the best approach is to give priority to schools, while making sure that libraries receive enough funding to stay open and keep their services up to date.

**Notes:** a clear position that still recognizes the value of libraries, with reasons, a fairness point and a balanced conclusion; precise vocabulary (*investment*, *give priority to*, *up to date*).

### 110 model answer

I disagree with this idea. Almost all children go to school every day, so money for school technology helps many students. Computers and the internet prepare students for future jobs. If schools do not have technology, poor students will fall behind. Libraries are also important, because they have free books. But I think schools should get more money first.

**Notes:** a clear opinion with relevant reasons; simpler language and a shorter conclusion.

### 85 model answer

I think library is important because have many book. But now everybody use internet so school need computer.

**Notes:** very short; errors (*library is important* with no article, *because have many book*, *everybody use*, *school need computer*), and the opinion is unclear.

## Writing Sample 13 — Well paid or meaningful work

> **Is it more important for work to be well paid or personally meaningful? Defend your view.**

### 130+ model answer

In my view, it is more important for work to be personally meaningful than well paid, as long as the salary covers a person's basic needs. Most adults spend around forty hours a week at work, which is a large part of their lives. If the job feels pointless, even a high salary may not stop them from feeling stressed and unhappy. In contrast, people who believe their work matters, such as nurses, teachers or engineers building clean energy systems, often stay motivated even when the job is difficult. Many people also say that a sense of purpose and good relationships at work matter more to their happiness than a pay rise. Of course, money cannot be ignored. Someone who cannot pay rent or support a family will struggle to enjoy any job. Therefore, the ideal situation is a job that pays fairly and also gives a sense of purpose, but if I had to choose, I would choose meaning.

**Notes:** a clear, qualified view with reasons, examples of meaningful jobs, a fair counterargument and a firm conclusion; precise vocabulary (*pointless*, *motivated*, *a sense of purpose*).

### 110 model answer

I think meaningful work is more important than money, if the salary is enough to live. People spend many hours at work every week. If they do not like their job, they will be unhappy even with a high salary. People like nurses and teachers often feel happy because their work helps others. But money is also important, because everyone needs to pay bills.

**Notes:** a clear opinion with examples; simpler vocabulary and a less developed counterargument.

### 85 model answer

Money is more important. Because without money you cannot live and pay the house. Good job is job with good money.

**Notes:** very short; errors (*Because without money…* as a fragment, *pay the house*, *Good job is job*), and there are no examples.

## Writing Sample 14 — Change one thing about your education

> **If you could change one thing about the education you received, what would it be and why?**

### 130+ model answer

If I could change one thing about the education I received, I would add much more practical, hands-on learning. At my school, most lessons involved listening to the teacher, copying notes from the board and memorizing information for exams. Although I passed my tests, I forgot much of what I had learned soon afterward, because I never had the chance to use it. For example, we studied the theory of electricity for months, but we never built a simple circuit ourselves. If our lessons had included more experiments, projects and real-world problems, I think I would have understood the material more deeply and remembered it longer. Practical learning would also have helped me develop skills such as teamwork and problem-solving, which I only started to learn at university. I believe students learn best by doing, not just by listening.

**Notes:** a clear change, a description of the problem, a specific example and the benefits the change would bring; good use of the third conditional (*If our lessons had included…, I would have understood…*).

### 110 model answer

If I could change one thing, I would add more practical lessons. At my school, we listened to the teacher and copied notes, and then we memorized everything for the exam. I forgot most of it later. For example, we studied electricity but never made a circuit. With more experiments and projects, I would understand and remember more.

**Notes:** the change and the example are clear; the language is simpler and the benefits are explained less fully.

### 85 model answer

I want more sport in my school. We study all day and is very boring. Sport is good for student.

**Notes:** very short; errors (*is very boring*, *good for student*), and the reasons are not developed.

---

## Part D — Speak About the Photo (20 seconds to prepare, 90 seconds)

*Task: speak about the photo for up to 90 seconds. A strong answer is often 130–160 words.*

## Speak About the Photo 2 — The construction site

> *Photo: A construction site with workers, machinery and a partly-built structure.*

**130+ model (about 150 words):** In this photo, I can see a busy construction site. Several workers are moving around, and there are some large machines, which are probably being used to lift or move heavy materials. In the middle of the site, there's a structure that is only partly built, so I think the project is still at an early or middle stage. It's hard to say exactly what it will become, but because of its size, it might be an apartment block, an office building or maybe a school. The workers seem to be focused on their jobs, and it looks like hard physical work, especially if the weather is hot. Scenes like this are very common in my city at the moment, because new buildings are going up everywhere. It always reminds me how many people and how much planning it takes to build the places we use every day.

**Notes:** a clear order (the general scene, the people and machines, the building, a guess about its purpose), cautious speculation (*probably*, *I think*, *It's hard to say*, *might be*) and a personal link at the end to fill the full 90 seconds.

## Speak About the Photo 3 — The coffee shop

> *Photo: The inside of a coffee shop with a counter, seating and customers.*

**130+ model (about 150 words):** This picture shows the inside of a coffee shop. At the back, there's a counter where customers order their drinks, and I imagine there's a coffee machine and maybe some cakes or pastries behind the glass. In front of the counter, there are tables and chairs, and several customers are sitting down. Some of them might be chatting with friends, while others could be working on laptops or simply relaxing with a drink. The atmosphere looks quite calm and comfortable, so it seems like a nice place to spend an hour or two. I think coffee shops have become more than just places to buy coffee. Many people use them as offices or meeting places, especially students and people who work from home. Personally, I like going to a small café near my home on Sunday mornings, because it's a good place to read and think quietly.

**Notes:** moves logically from the counter to the seating to the atmosphere; uses contrast (*Some… while others…*) and possibility (*might*, *could*, *I imagine*), then widens to a general comment and a personal example.

## Speak About the Photo 4 — The park picnic

> *Photo: People having a picnic outdoors in a park, with food on a blanket and trees around.*

**130+ model (about 150 words):** In this photo, a group of people are having a picnic in a park. They're sitting on a blanket on the grass, and there's some food spread out in front of them. I can't see every detail, but it looks like the kind of simple food people usually bring to a picnic, like sandwiches, fruit and drinks. There are trees all around them, so they probably chose a shady spot to stay out of the sun. Everyone seems relaxed, and it looks like a pleasant, peaceful day. It might be a family enjoying the weekend together, or maybe a group of friends celebrating something. I think picnics are a wonderful way to spend time with people, because they're cheap and you don't need any special plans. When I was a child, my family often had picnics in a park near our home, and those are some of my happiest memories.

**Notes:** describes the people, the food and the setting in order, is honest about what cannot be seen (*I can't see every detail, but…*), and offers two possible explanations before a personal memory.

## Speak About the Photo 5 — The street musician

> *Photo: A man playing a guitar on the street in front of a building.*

**130+ model (about 140 words):** This photo shows a man playing a guitar on the street, in front of a building. He seems to be a street musician, or busker, performing for people who are walking past. I can't tell exactly what kind of music he's playing, but he looks focused on his guitar, as if he's really enjoying it. The building behind him suggests he's in a town or city center, which makes sense, because street musicians usually choose busy places where many people pass by. He might be performing to earn some money, or perhaps he just loves playing in public. I think street music makes a city feel more alive and friendly. When I hear someone playing on the street, I often stop for a minute to listen, and if the music is good, I usually leave a little money to show my appreciation.

**Notes:** identifies the main subject and uses a precise word (*busker*), then reasons from evidence (*The building behind him suggests…*), gives two possible motives and ends with an opinion and a personal habit.

## Speak About the Photo 6 — The harbour

> *Photo: A boat docked at a harbour on the calm water.*

**130+ model (about 140 words):** In this picture, there's a boat docked at a harbor. The water is very calm, almost like a mirror, so the weather was probably quiet and still when the photo was taken. The boat is tied up and doesn't seem to be going anywhere at the moment. It could be a fishing boat waiting for its next trip, or perhaps a small private boat that someone uses on weekends. There don't seem to be many people around, so the whole scene feels peaceful and relaxing. Harbors are usually busy places in the early morning, when fishermen go out, so maybe this photo was taken later in the day. I find scenes like this very calming. If I had a free afternoon, I'd love to sit near a harbor like this one, drink a cup of tea and just watch the boats and the water.

**Notes:** a short scene is extended naturally with careful guesses (*probably*, *could be… or perhaps…*, *maybe*), reasoning from detail (calm water → still weather), and a hypothetical personal wish (*If I had…, I'd love to…*).

## Speak About the Photo 7 — The factory floor

> *Photo: A factory floor filled with industrial machines and equipment.*

**130+ model (about 150 words):** This photo shows the floor of a large factory, and it's full of industrial machines and equipment. The machines look big and heavy, so this is probably a place where things are manufactured on a large scale, maybe car parts, metal products or packaging. I can't see clearly what is being made, but the space looks well organized, with the equipment arranged in lines. Factories like this are usually very noisy, and workers often need to wear safety equipment, such as helmets, gloves and ear protection. It seems like a place where safety rules are extremely important, because one mistake with a large machine could be dangerous. Today, many factories use more and more automation, so fewer workers are needed than in the past. I visited a factory once on a school trip, and I still remember how loud it was and how fast everything moved.

**Notes:** describes what is visible, admits what is not (*I can't see clearly…*), and adds relevant background knowledge (noise, safety, automation) before a personal memory; precise vocabulary (*manufactured*, *on a large scale*, *automation*).

## Speak About the Photo 8 — The mountain trail

> *Photo: A person climbing wooden steps on a trail through a wooded hillside.*

**130+ model (about 150 words):** In this photo, a person is climbing some wooden steps on a trail. The trail goes up through a hillside that is covered with trees, so it looks like a forest or a nature park. The wooden steps have probably been built to make the steep part of the path easier and safer to walk on. The person seems to be hiking, maybe alone or perhaps with friends who are just outside the picture. Because the steps go uphill, it's probably quite a tiring part of the walk, but the views at the top might be worth the effort. The whole place looks green, quiet and full of fresh air. I really enjoy hiking, because it's a great way to exercise and clear my mind at the same time. A trail like this one would be perfect for a Saturday morning, especially in spring or early fall.

**Notes:** links observation to reasoning (*Because the steps go uphill, it's probably quite tiring*), uses a passive (*have probably been built*) and ends with a personal preference and a specific suggestion.

## Speak About the Photo 9 — The wedding celebration

> *Photo: People dressed in white dancing and celebrating outdoors on the grass.*

**130+ model (about 150 words):** This photo shows a group of people celebrating outdoors on the grass. Many of them are dressed in white, and they're dancing, so it looks like a wedding party or another special celebration. Everyone seems very happy and full of energy, and some of them might be family members or close friends of the couple. Because the party is outside, the weather was probably warm and sunny that day. I imagine there's music playing, maybe a band or a DJ, and perhaps there's food and drinks somewhere nearby. In some cultures, guests wear white to a wedding, while in others, only the bride wears white, so this could tell us something about where the celebration is taking place. I love weddings because they bring whole families together. At my cousin's wedding last year, we danced until late at night, and it was one of the best evenings I've had.

**Notes:** draws a reasonable conclusion from the clothes and the dancing, adds an intelligent cultural comment that uses contrast (*while in others*), and closes with a relevant personal example.

## Speak About the Photo 10 — The cafe table

> *Photo: Two people sitting and talking at a cafe table beside large windows.*

**130+ model (about 150 words):** In this picture, two people are sitting at a table in a café, and they're talking to each other. Next to them, there are large windows, so a lot of natural light is coming in, which makes the place look bright and pleasant. They might be friends catching up after a long time, or colleagues having an informal meeting. They seem relaxed, so I think it's probably a friendly conversation rather than something serious. There may be cups of coffee or tea on the table, which would be typical in a café like this. Places with big windows are nice because you can watch the street outside while you chat. I think meeting someone face to face in a café is very different from talking online. You can see their expressions and give them your full attention. I try to meet my closest friends like this at least once a month.

**Notes:** describes the people and the setting, compares two possible situations and chooses one with a reason (*They seem relaxed, so…*), then develops a short opinion about face-to-face contact.

## Speak About the Photo 11 — The football match

> *Photo: A crowd of spectators watching a football match in a stadium.*

**130+ model (about 140 words):** This photo shows a crowd of spectators watching a football match in a large stadium. The stands seem to be full of people, so it must be an important or popular game. Fans at matches like this usually wear their team's colors and sing or shout to support their players. From the picture, it's hard to tell which teams are playing or what the score is, but the atmosphere looks exciting. Matches like this can bring together tens of thousands of people who don't know each other, but who share the same hopes for ninety minutes. That's one of the reasons why football is so popular around the world. I've only been to a big stadium once, but I'll never forget the noise when the home team scored. Watching on television is convenient, but being there in person is a completely different experience.

**Notes:** uses deduction (*it must be an important game*), honest limits (*it's hard to tell…*), a general comment on why the sport is popular, and a contrast in the conclusion (*convenient, but… completely different*).

## Speak About the Photo 12 — The beach

> *Photo: Waves rolling onto a sandy beach beside the open sea.*

**130+ model (about 150 words):** In this picture, I can see waves rolling onto a sandy beach, with the open sea stretching out behind it. There don't seem to be any people in the photo, so the beach looks empty and very peaceful. It might have been taken early in the morning, or perhaps outside the tourist season, when fewer people visit. The waves aren't huge, but they're big enough to make the scene feel alive and full of movement. I imagine you could hear the sound of the water and feel a cool breeze. Beaches like this are perfect for a long walk, especially if you want to relax and think. Personally, I find the sea very calming. Whenever I feel stressed, a short walk by the water helps me feel better. One day, I'd like to spend a whole week near a quiet beach like this one, without my phone.

**Notes:** a simple scene is described with senses (*hear the sound*, *feel a cool breeze*) and reasoned guesses (*early in the morning, or perhaps outside the tourist season*), ending with a personal habit and a future wish.

## Speak About the Photo 13 — The flower garden

> *Photo: Bright orange flowers in bloom in a garden.*

**130+ model (about 140 words):** This photo shows a garden full of bright orange flowers in bloom. The color is very strong and cheerful, and the flowers seem healthy, so someone is probably taking good care of this garden. Because so many flowers are open at the same time, it's likely to be spring or summer. I'm not sure what kind of flowers they are. They could be marigolds or something similar, but I'd need to look more closely to be certain. Gardens like this are not only beautiful but also useful, because they attract bees and butterflies, which are important for nature. I think gardening is a very relaxing hobby. My grandmother had a small garden full of flowers, and as a child I used to help her water them every evening. Even now, when I see bright flowers like these, they remind me of her.

**Notes:** handles an object with few details by reasoning (season, care), honestly hedging an identification (*could be… but I'd need to look more closely*), adding a broader point (bees and butterflies) and a personal memory.

## Speak About the Photo 14 — The cup of coffee

> *Photo: A white ceramic cup of coffee sitting on a wooden table.*

**130+ model (about 150 words):** In this picture, there's a white ceramic cup of coffee sitting on a wooden table. It's a simple image, but it feels warm and comfortable. The coffee is probably freshly made, and it might be the start of someone's day, or perhaps a short break in the afternoon. The contrast between the white cup and the brown wooden table makes the photo look calm and natural. It could be in someone's kitchen or in a quiet café. For many people, a cup of coffee is an important daily ritual. It helps them wake up, focus on work or simply take a few minutes for themselves. I usually drink one cup in the morning, while I check my plans for the day. I don't drink coffee after four o'clock, though, because it stops me from sleeping well. Sometimes the simplest things, like a good cup of coffee, make a day better.

**Notes:** shows how to keep speaking about a very simple photo: describe it, guess about the situation, comment on the visual contrast, widen to a general habit, then add personal detail with reasons.

## Speak About the Photo 15 — The child and toys

> *Photo: A child playing with colourful toy cars on a wooden table.*

**130+ model (about 140 words):** This photo shows a child playing with colorful toy cars on a wooden table. The child seems completely focused on the game, maybe pushing the cars around or lining them up. The bright colors of the toys stand out against the brown wood. It's probably at home, perhaps in the living room or in a playroom. Children often use toys like this to imagine stories, such as races, traffic jams or road trips, and that kind of play is actually very good for their creativity. It also helps them develop their hand skills. I think simple toys are sometimes better than electronic ones, because children have to use their imagination instead of just watching a screen. When I was little, I had a box of toy cars too, and I spent hours building roads for them out of books and blankets.

**Notes:** describes the action and the setting, explains why this kind of play matters (*creativity*, *hand skills*), gives a clear opinion with a reason and ends with a vivid childhood example.

## Speak About the Photo 16 — The sleeping cat

> *Photo: A brown tabby cat lying asleep on a grey sofa.*

**130+ model (about 150 words):** In this picture, a brown tabby cat is lying asleep on a gray sofa. It looks completely relaxed, as if it doesn't have a single worry in the world. Tabby cats have those striped patterns in their fur, and this one seems well cared for, so it's probably someone's pet. The sofa looks soft and comfortable, and the cat has clearly found the perfect place to rest. Cats sleep for a large part of the day, so this is a very normal scene in many homes. I think pets like cats are good for people, because they're calming to have around and they don't need as much attention as dogs. Many people say that stroking a cat helps them relax after a stressful day. We had a cat when I was a teenager, and she always chose the warmest spot in the house to sleep, just like this one.

**Notes:** uses a vivid comparison (*as if it doesn't have a single worry*), background knowledge (striped fur, how much cats sleep), a reasoned opinion with a comparison (*don't need as much attention as dogs*) and a matching personal example.

## Speak About the Photo 17 — The supermarket aisle

> *Photo: Shelves stocked with products along a supermarket aisle.*

**130+ model (about 150 words):** This photo shows an aisle in a supermarket, with shelves on both sides full of products. Everything looks neatly arranged, with items lined up in rows, which makes it easy for customers to find what they need. I can't see exactly what the products are from here, but it could be the section for packaged food, drinks or household items. There don't seem to be many shoppers, so it might be early in the morning or late in the evening, when supermarkets are quieter. Supermarkets usually place their most expensive products at eye level, so shoppers notice them first, while cheaper brands are often on the lower shelves. That's why I always look at the whole shelf before I choose. I prefer shopping when the store is quiet like this, because I can compare prices without rushing, and I'm less likely to buy things I don't really need.

**Notes:** describes the layout, makes careful guesses about the products and the time, adds useful background knowledge with contrast (*at eye level… while cheaper brands…*) and links it to a personal shopping habit.

## Speak About the Photo 18 — The playground

> *Photo: A wooden playground with climbing equipment surrounded by trees.*

**130+ model (about 150 words):** In this picture, there's a wooden playground with climbing equipment, and it's surrounded by trees. It looks like it's in a park, and the natural wood fits nicely with the green environment. I don't see any children playing at the moment, so it might be early in the day or during school hours. The climbing equipment probably includes things like ladders, bridges and maybe a slide, which would help children build strength and confidence. Playgrounds like this are very important for families, especially in cities, where many children live in apartments without gardens. They give children a safe place to run, climb and make friends. I think more cities should build natural playgrounds like this one, instead of plastic ones, because they look better and they encourage children to spend time outdoors. If I had children, this is exactly the kind of place I'd take them.

**Notes:** describes the setting, explains the purpose of the equipment, argues why playgrounds matter in cities, gives a recommendation with a reason, and ends with a hypothetical personal link (*If I had children…*).

## Speak About the Photo 19 — The library

> *Photo: A large library reading room lined with bookshelves and study tables.*

**130+ model (about 140 words):** This photo shows a large reading room in a library. The walls are lined with bookshelves, and there are long tables in the middle where people can sit and study. It looks very quiet and organized, the kind of place where everyone speaks in a whisper. The room might belong to a university or a big public library, because it's so large and well equipped. I imagine students come here to prepare for exams, while other visitors might read newspapers or do research. Even though we can find almost anything online today, I think libraries are still very valuable. They offer free access to books and a calm space where it's easier to concentrate than at home. When I was preparing for my final exams, I studied in a library like this almost every day, and I'm sure it helped me get better results.

**Notes:** describes the room, makes a reasoned guess about where it is, contrasts different visitors, defends the value of libraries against a counterpoint (*Even though…*) and ends with a relevant personal experience.

---

## Part E — Read, Then Speak (20 seconds to prepare, 90 seconds)

*Task: read the prompt and speak about it for up to 90 seconds. A strong answer is often 140–170 words.*

## Read, Then Speak 2 — Favourite weekend

> **Read the prompt, then speak about it:** *Describe your favourite way to spend a weekend. What do you do, and who do you spend it with?*

**130+ model (about 150 words):** My favorite way to spend a weekend is to mix a bit of activity with a lot of rest. On Saturday mornings, I usually go for a long walk or a bike ride, because after a week of sitting at a desk, I really need to move. In the afternoon, I meet a couple of close friends, and we often try a new café or cook lunch together at someone's home. Saturday evenings are for my family. We usually eat dinner together and watch a movie, which is something we rarely have time for during the week. Sunday is my quiet day. I sleep a little later, read a book and prepare for the week ahead, for example by planning my meals and checking my schedule. I like this balance because I start Monday feeling rested, but I also feel that I've done something enjoyable with the people who matter most to me.

**Notes:** answers both parts of the prompt (what and who), follows a clear time order (Saturday morning → afternoon → evening → Sunday) and ends with a reason that ties the answer together.

## Read, Then Speak 3 — A change in your community

> **Read the prompt, then speak about it:** *Talk about a change you would like to see in your community. Why does it matter, and how could it happen?*

**130+ model (about 150 words):** One change I'd really like to see in my community is more safe spaces for walking and cycling. At the moment, most streets in my neighborhood are designed for cars. The sidewalks are narrow, and there are almost no bike lanes, so many people drive even for very short trips. This matters for several reasons. First, more walking and cycling would make people healthier. Second, it would reduce traffic and air pollution, which are both getting worse. And finally, it would make the neighborhood friendlier, because people would actually meet each other on the street. I think it could happen step by step. The local council could start by painting protected bike lanes on the main roads and widening the sidewalks near schools. Residents could also support the idea by attending community meetings and showing that there's real demand for it. Small changes like these can make a big difference over time.

**Notes:** names the change, explains the current problem, gives three ordered reasons (*First*, *Second*, *finally*) and finishes with realistic steps, which answers every part of the prompt.

## Read, Then Speak 4 — Public transport policy

> **Read the prompt, then speak about it:** *Should governments encourage people to use public transport instead of cars? Give your opinion and reasons.*

**130+ model (about 150 words):** In my opinion, governments should definitely encourage people to use public transport instead of cars. The first reason is the environment. Cars are one of the biggest sources of air pollution in cities, and if more people took buses and trains, the air would be cleaner and emissions would fall. The second reason is traffic. In many cities, the roads are already full, and building more roads usually just attracts more cars. Public transport can move far more people using the same amount of space. However, encouragement only works if public transport is good. If buses are late, crowded or expensive, people will keep driving. So governments need to invest in frequent, reliable services and keep ticket prices low. They could also make driving into the city center more expensive, for example with parking fees. In short, I think it's the right goal, but it needs real investment to succeed.

**Notes:** a clear opinion, two developed reasons, an important condition introduced with *However*, practical suggestions and a short conclusion (*In short*).

## Read, Then Speak 5 — An important decision

> **Read the prompt, then speak about it:** *Describe a decision you made that turned out to be important. What was it, and what did you learn?*

**130+ model (about 150 words):** An important decision I made was to move to another city for university, instead of studying in my hometown. At the time, it was a difficult choice. My family wanted me to stay close to home, and I was nervous about living alone for the first time. However, the university in the other city had a much better program in my subject, so I decided to take the risk. The first few months were hard. I felt lonely, and I had to learn how to cook, manage my money and solve problems by myself. But gradually, I made new friends and became much more confident. Looking back, it was one of the best decisions of my life, not only because of my education, but because it helped me grow up. What I learned is that the right choice is not always the comfortable one, and that difficult situations often teach us the most.

**Notes:** tells the decision as a story (situation → difficulty → result) and states the lesson clearly at the end; good sequencing (*At the time*, *The first few months*, *gradually*, *Looking back*).

## Read, Then Speak 6 — Dependent on the internet

> **Read the prompt, then speak about it:** *Some say people today are too dependent on the internet. To what extent do you agree, and why?*

**130+ model (about 160 words):** I agree to a large extent that people today are too dependent on the internet. Of course, the internet is extremely useful. We use it for work, banking, shopping and staying in touch with family. The problem is that many people can no longer manage simple tasks without it. For example, a lot of people can't find their way around their own city without a map app, and when the internet goes down at work, everything stops. Another issue is attention. Because information is always available, many people check their phones constantly and find it hard to concentrate on one thing for long. That said, I don't think the answer is to stop using the internet. Instead, we should keep some basic skills, like reading a paper map or remembering important phone numbers, and set limits, for example by switching off notifications in the evening. So, the internet is a great tool, but it shouldn't control our lives.

**Notes:** a clearly qualified position (*to a large extent*), a fair concession (*Of course*), two supported problems, a balanced turn (*That said*) and a practical solution, so the extent of agreement is explained.

## Read, Then Speak 7 — Team or alone

> **Read the prompt, then speak about it:** *Do you think it is better to work in a team or alone? Explain your view with examples.*

**130+ model (about 150 words):** I think it depends on the task, but in most cases, working in a team gives better results. When people with different skills work together, they can share ideas and notice mistakes that one person might miss. For example, at university, I worked on a group project where one person was good at research, another at design and I was good at writing. The final project was much stronger than anything we could have done alone. Teams also help people stay motivated, because you don't want to let the others down. However, working alone is better for tasks that need deep concentration, like writing a detailed report or studying for an exam. In those situations, a group can actually slow you down with too many meetings and discussions. So my view is that the best approach is a mix: plan and review together as a team, but do the focused work individually.

**Notes:** gives a nuanced answer with a clear main view, a concrete example, a fair counterpoint (*However*) and a balanced conclusion that answers the question directly.

## Read, Then Speak 8 — A recent skill

> **Read the prompt, then speak about it:** *Describe a skill you have learned recently. How did you learn it, and how has it helped you?*

**130+ model (about 150 words):** A skill I've learned recently is cooking proper meals from scratch. Until last year, I mostly ate ready meals or ordered food, which was expensive and not very healthy. So I decided to learn. I started by watching short cooking videos online and choosing one simple recipe each week, like a vegetable curry or a pasta dish. At first, I made a lot of mistakes. I burned rice twice and used far too much salt! But I practiced regularly, and my aunt, who is an excellent cook, gave me some useful tips on the phone. This skill has helped me in several ways. I'm saving a lot of money, I eat much more healthily and I actually enjoy the time I spend in the kitchen, because it helps me relax after work. I've even cooked dinner for my friends a few times, and they were surprised by how good it was.

**Notes:** covers all three parts (the skill, how it was learned, how it has helped), adds honest detail about early mistakes, and lists clear benefits; natural spoken style (*So I decided to learn*, *I burned rice twice*).

## Read, Then Speak 9 — A useful technology

> **Read the prompt, then speak about it:** *Talk about a piece of technology you find useful in daily life. How has it changed how you do things?*

**130+ model (about 160 words):** A piece of technology I find really useful in daily life is my smartphone's map app. Before I started using it, I often got lost in new places, and I had to ask people for directions or look at paper maps. Now, I can find almost any address in seconds, and the app shows me the fastest way to get there by car, bus or on foot. It has changed how I do things in several ways. First, it saves me a lot of time, because it warns me about traffic and suggests a different route. Second, it has made me more confident about traveling. When I visit a new city, I'm not afraid of getting lost, so I explore much more. It even tells me when the next bus is coming. The only downside is that I sometimes depend on it too much, and I don't really learn the streets myself. Still, it's one of the most helpful tools I use every day.

**Notes:** names one specific technology, contrasts *before* and *now*, gives two ordered effects, and adds a fair downside before a short conclusion (*Still*).

## Read, Then Speak 10 — Plan or be spontaneous

> **Read the prompt, then speak about it:** *Some people plan everything in advance; others like to be spontaneous. Which are you, and why?*

**130+ model (about 150 words):** I'm definitely more of a planner than a spontaneous person. I like to know what's happening in advance, because it makes me feel calm and organized. For example, at the start of every week, I write down my main tasks, appointments and even what I'm going to cook for dinner. When I travel, I book my accommodation early and make a rough plan for each day, so I don't waste time deciding what to do. Planning also helps me avoid stress, because I'm rarely late or surprised by deadlines. That said, I've learned that too much planning can be a problem. Some of my best memories happened when plans changed, like the time our train was canceled and we spent an unexpected day exploring a small town. So now I try to leave some free time in my plans, because a little spontaneity can make life more interesting.

**Notes:** answers *which* and *why* immediately, supports the answer with everyday and travel examples, then balances it with a short story and a reflective conclusion.

## Read, Then Speak 11 — A person you admire

> **Read the prompt, then speak about it:** *Describe a person you admire. What qualities do they have, and how have they influenced you?*

**130+ model (about 150 words):** A person I really admire is my older sister. She's a nurse, and she works long shifts in a busy hospital, often at night. What I admire most about her is her patience. No matter how tired she is, she always speaks kindly to her patients and listens carefully to their worries. She's also very hardworking and determined. When she was studying, she worked part-time in a shop to pay for her course, and she still graduated near the top of her class. Another quality I admire is her honesty. She always tells me the truth, even when it isn't what I want to hear. She's influenced me in many ways. Watching her has taught me that hard work pays off, and that being kind to people is just as important as being successful. Whenever I face a difficult situation, I often ask myself what she would do.

**Notes:** introduces the person, describes three qualities with an example for each, and explains the influence at the end; clear linking (*What I admire most*, *also*, *Another quality*).

## Read, Then Speak 12 — A meal you enjoy

> **Read the prompt, then speak about it:** *Describe a meal you enjoy cooking or eating. What is in it, and why do you like it?*

**130+ model (about 150 words):** A meal I really enjoy cooking and eating is chicken biryani. It's a rice dish made with long-grain rice, chicken, onions, yogurt and a mixture of spices like cumin, cardamom and cinnamon. Some families also add potatoes or boiled eggs. The rice and the chicken are cooked separately at first, and then they're layered together and cooked slowly, so all the flavors mix. I like it for several reasons. First, the smell while it's cooking is amazing. It fills the whole house and makes everyone hungry. Second, it's a meal for sharing. In my family, we usually make a big pot for special occasions, like birthdays or holidays, so it reminds me of happy times with my relatives. It does take time to prepare, but I find the process relaxing, especially when someone helps me in the kitchen. For me, biryani isn't just food, it's a family tradition.

**Notes:** describes what is in the meal and how it is made, gives two developed reasons and ends with a memorable line; precise food vocabulary (*long-grain*, *layered*, *flavors*).

## Read, Then Speak 13 — A place to visit

> **Read the prompt, then speak about it:** *Talk about a place you would like to visit one day. Why do you want to go there?*

**130+ model (about 160 words):** One place I'd love to visit one day is Japan, especially Kyoto. I've wanted to go there since I was a teenager, when I first watched documentaries about Japanese culture. Kyoto is famous for its traditional temples, gardens and old wooden houses, and I'd love to walk through those streets and see how history and modern life exist side by side. Another reason is the food. I'd like to try real Japanese dishes, not just the versions we have in restaurants here. I'm also interested in the way Japanese cities are organized. Everyone says the public transport is extremely punctual and the streets are very clean, and I'd like to see that for myself. Ideally, I'd go in spring, when the cherry blossoms are in bloom, although I know that's also the busiest time for tourists. I'm saving a little money every month, so I hope I can make this trip in the next few years.

**Notes:** names a specific place and explains why with three clear reasons (culture, food, organization), adds a sensible detail about timing with a contrast (*although*) and ends with a realistic plan.

---

## Part F — Speaking Sample (30 seconds to prepare, 3 minutes)

*Task: speak about the topic for up to 3 minutes. At a calm pace, a strong answer is often 240–280 words.*

## Speaking Sample 2 — A community problem

> **Describe a problem in your community and suggest realistic ways it could be solved.**

**130+ model (about 250 words):** One problem in my community is the lack of activities for teenagers. In my neighborhood, there's no youth center, the sports fields are often locked, and most cafés are too expensive for young people. As a result, many teenagers spend their free time at home on their phones, or they hang around in the streets with nothing to do. Some parents worry that this leads to boredom, loneliness and sometimes trouble.

I think there are several realistic ways to solve this. First, the local council could open school sports facilities in the evenings and on weekends. The buildings and fields already exist, so the cost would mainly be for a caretaker and some basic supervision. Second, the community could create a small youth club in an existing building, like a library or a community hall. It wouldn't need to be fancy. A few tables, some games, free Wi-Fi and a couple of trained volunteers would already make a big difference.

Third, local businesses could get involved. For example, a sports shop might sponsor a weekly football tournament, or a café could offer cheap drinks to students one afternoon a week. This would also be good publicity for the businesses.

Finally, it's important to ask teenagers themselves what they want. If young people help to design the activities, they're much more likely to use them.

In my view, none of these solutions is very expensive, but together they could make the neighborhood a much better place to grow up.

**Notes:** a clear problem with consequences, then four ordered, realistic solutions (*First*, *Second*, *Third*, *Finally*), each with a concrete detail about cost or method, and a short concluding judgment. At a calm pace this fills about 2.5–3 minutes.

## Speaking Sample 3 — A lesson learned

> **Describe an experience that taught you something important. What happened, and what did you learn from it?**

**130+ model (about 260 words):** An experience that taught me something important happened during my first job, when I was working in a small office. My manager asked me to prepare a report for an important client by Friday. I was confident, so I didn't ask many questions. I simply guessed what the client wanted and started working.

On Thursday afternoon, I showed my manager the report, and she looked surprised. It turned out I had misunderstood the main purpose. The client wanted a comparison of costs, but I'd written a general description of our services. I had to stay late that night and most of Friday morning to rewrite almost everything. In the end, we sent it on time, but it was stressful, and I felt embarrassed.

What I learned from this is that asking questions is not a sign of weakness. At the time, I thought asking too many questions would make me look inexperienced. Now I realize the opposite is true. A few minutes of clarification at the start can save hours of work later.

Since then, I always make sure I understand a task before I begin. I repeat the instructions in my own words, and I ask about the deadline, the format and what a good result looks like. This habit has helped me not only at work but also in my studies and even in my personal life, because many problems happen when people assume instead of asking.

So, although the experience was unpleasant, I'm grateful for it, because it changed the way I work.

**Notes:** tells a complete story (the situation, the mistake, the consequence), states the lesson clearly, explains how it changed behavior and ends with reflection; natural narrative linking (*It turned out*, *In the end*, *Since then*).

## Speaking Sample 4 — A goal you pursue

> **Talk about a goal you are working towards. Why is it important to you, and how are you pursuing it?**

**130+ model (about 250 words):** A goal I'm working toward at the moment is to become fluent enough in English to study for a master's degree abroad. It's important to me for several reasons.

First, the program I'm interested in, which focuses on public health, is taught in English, and the best universities in this field are in English-speaking countries. Second, I believe that studying abroad would help me grow as a person. I'd meet people from many different backgrounds, and I'd have to become more independent. And finally, strong English would open more career opportunities when I return home, because many international organizations work in English.

I'm pursuing this goal in a few practical ways. Every day, I spend at least an hour on English. In the morning, I listen to podcasts on my way to work, and in the evening, I do reading and writing practice. Twice a week, I join an online conversation group, which has really helped my speaking confidence. I also keep a small notebook of new words and phrases, and I review it every weekend.

At the same time, I'm preparing my application. I've started researching universities, and I've asked two of my former teachers if they would write recommendation letters for me.

It isn't always easy. Some days I'm tired after work and I don't feel like studying. But when that happens, I remind myself why the goal matters, and I try to do at least a little. I think steady progress is more important than perfect days.

**Notes:** explains the goal and three reasons, then describes concrete daily and weekly steps, and finishes with an honest difficulty and a mature attitude (*steady progress is more important than perfect days*).

## Speaking Sample 5 — A positive influence

> **Describe someone who has had a positive influence on your life, and explain how.**

**130+ model (about 260 words):** Someone who has had a very positive influence on my life is my grandfather. He was a carpenter for more than forty years, and although he didn't have much formal education, he was one of the wisest people I've ever known.

When I was a child, I spent most of my summer holidays with him. He let me help him in his workshop, and he taught me how to measure, cut and build simple things, like a bookshelf and a birdhouse. But the most important lessons weren't really about wood. He always said, "Measure twice, cut once," and he meant it about life too. He taught me to think carefully before acting and to take pride in doing a job properly, even when nobody is watching.

He also showed me the value of patience. If something went wrong, he never got angry. He would just smile, look at the problem calmly and find a solution. I remember once I broke a piece he had worked on for hours, and instead of shouting, he showed me how to fix it.

As an adult, I see his influence in many parts of my life. When I study or work, I try to be careful and thorough. When things go wrong, I try to stay calm, like he did. And I've learned to respect people for their skills and character, not just their qualifications.

He passed away a few years ago, but I still think about his advice almost every day. In many ways, he shaped the person I am today.

**Notes:** introduces the person with context, gives specific memories that show each quality (care, pride, patience), connects them to present-day behavior and ends with a respectful reflection. The quoted saying is a common proverb, used here as a natural detail.

## Speaking Sample 6 — Practical vs academic

> **Do you think schools should focus more on practical skills than on academic subjects? Explain your view.**

**130+ model (about 250 words):** I believe schools should give more attention to practical skills, but I don't think they should replace academic subjects. Ideally, the two should be combined.

On the one hand, many students finish school without important life skills. They can solve equations, but they don't know how to make a budget, cook a healthy meal, write a professional email or understand a rental contract. These are things everyone needs, and when young people don't learn them, they often make costly mistakes. Practical lessons can also be very motivating, especially for students who find traditional classes boring. When they see how knowledge is used in real life, they often become more interested in learning.

On the other hand, academic subjects are still essential. Mathematics trains logical thinking, history helps us understand society, and science teaches us to test ideas with evidence. These subjects also prepare students for university and for many careers. If schools focused only on practical skills, they might limit students' future options.

So, I think the best approach is to teach academic subjects in a more practical way. For example, math lessons could include managing a budget or comparing loans, and science classes could include cooking or simple repairs. Schools could also add a short life-skills course in the final years, covering topics like money, work and health.

In conclusion, students need both kinds of knowledge. Academic subjects give them a strong foundation, and practical skills help them use that foundation in the real world.

**Notes:** a balanced position stated at the start, developed with *On the one hand / On the other hand*, then a specific compromise with examples and a clear conclusion.

## Speaking Sample 7 — Social media's effect

> **Some believe social media does more harm than good. Discuss your opinion with reasons and examples.**

**130+ model (about 260 words):** In my opinion, social media does slightly more harm than good, although it clearly has important benefits.

Let me start with the positives. Social media makes it very easy to stay in touch with friends and family who live far away. For example, my cousins live in another country, and thanks to social media, we share photos and messages almost every day. It's also useful for spreading information quickly, such as news about local events, and it gives small businesses a cheap way to find customers.

However, I think the negative effects are more serious. First, social media can harm people's mental health, especially young people. Many users compare themselves with the perfect images they see online, and this can make them feel anxious or unhappy with their own lives. Second, it spreads false information very easily. A misleading post can be shared thousands of times before anyone checks whether it's true. And third, it's designed to keep us scrolling. Many people spend hours on these apps every day, time that could be used for sleep, exercise or real conversations.

That doesn't mean we should stop using social media completely. I think the solution is to use it more consciously. For example, we can turn off notifications, set daily time limits and follow accounts that teach us something useful instead of ones that make us feel bad.

So, overall, social media is a powerful tool, but because of its effects on mental health, information and time, I believe it currently does more harm than good.

**Notes:** a clear, qualified opinion, fair positives with a personal example, three ordered negatives, a practical middle ground and a conclusion that repeats the reasons briefly.

## Speaking Sample 8 — An important place

> **Describe a place that is important to you, and explain why it matters.**

**130+ model (about 250 words):** A place that's very important to me is the small public library in the town where I grew up. From the outside, it isn't impressive. It's an old two-story building with a red door and a few trees in front of it. But for me, it's full of memories.

When I was about eight years old, my mother started taking me there every Saturday morning. The children's section was on the ground floor, with colorful carpets and big cushions, and I could spend hours there choosing books. The librarian, an older woman with glasses, always recommended new stories for me, and she remembered which books I liked. Because of her, I became a real reader.

Later, when I was a teenager, the library became my study place. My home was small and noisy, and I shared a room with my brother, so it was difficult to concentrate. At the library, it was quiet, and the long wooden tables on the second floor were perfect for doing homework. I prepared for all my important exams there.

The library matters to me because it gave me two things: a love of reading and a place where I could focus on my future. It was also completely free, which meant that anyone, rich or poor, could use it.

Whenever I visit my hometown now, I still go inside for a few minutes. It always makes me feel calm, and it reminds me how much a simple public place can change someone's life.

**Notes:** describes the place physically, tells how its role changed over time (*When I was about eight*, *Later, when I was a teenager*), explains clearly why it matters and ends with a present-day connection and a wider point.

## Speaking Sample 9 — Free higher education

> **Should higher education be free for everyone? Give your opinion and support it.**

**130+ model (about 250 words):** Personally, I believe higher education should be free, or at least very affordable, for everyone who has the ability to study.

My first reason is equality of opportunity. In many countries, talented students from poor families don't go to university because they can't afford the fees or they're afraid of large debts. This means society loses many potential doctors, engineers and teachers simply because of money. Free education would allow students to choose their path based on their abilities and interests, not their parents' income.

My second reason is that educated people benefit the whole society, not only themselves. Graduates usually earn more and therefore pay more taxes. They also contribute through research, new businesses and public services. So, in a way, free higher education is an investment that the country gets back over time.

Of course, there are strong arguments on the other side. Universities are expensive to run, and if they're free, taxpayers have to pay, including people who never went to university themselves. There's also a risk that some students might not take their studies seriously if they don't pay anything.

To deal with these problems, I think free education should come with some conditions. For example, students could be required to pass their courses each year to keep their free place. Governments could also focus funding on subjects that the country really needs.

In conclusion, although free higher education is costly, I believe the long-term benefits for individuals and society are greater than the costs.

**Notes:** a clear position with two developed reasons, an honest counterargument (*Of course, there are strong arguments on the other side*), practical conditions that answer it and a firm conclusion.

## Speaking Sample 10 — Responsibility for the environment

> **To what extent should individuals be responsible for protecting the environment? Discuss.**

**130+ model (about 270 words):** I think individuals have a real responsibility to protect the environment, but it's a shared responsibility. Individuals can't solve the problem alone, and governments and companies have to do most of the heavy lifting.

Let me start with what individuals can do. Small daily choices really add up when millions of people make them. For example, we can use public transport, walk or cycle instead of driving short distances. We can reduce waste by recycling, avoiding single-use plastic and buying only what we need. We can also save energy at home by switching off lights and devices. And as consumers, we can support companies that act responsibly. In my own life, I've started carrying a reusable water bottle and shopping bag, which is easy and saves money too.

However, there's a limit to what individuals can achieve. The largest sources of pollution are things like power plants, heavy industry and transport systems, which individuals don't control. A person can recycle carefully, but if the city doesn't have a proper recycling system, much of it may still end up in a landfill. That's why governments need to set clear rules, invest in clean energy and make green choices cheaper and easier for everyone.

In other words, individuals and governments depend on each other. When governments create good systems, it's easier for people to make good choices, and when people care about the environment, they put pressure on governments to act.

So, to answer the question, individuals should be responsible to a reasonable extent, mainly through their daily habits and their voices as citizens, but the biggest changes must come from larger organizations.

**Notes:** answers *to what extent* directly, gives individual actions with a personal example, explains their limits with a concrete case, shows how the two sides depend on each other and returns to the question in the conclusion.

## Speaking Sample 11 — Connected or isolated

> **Is technology making people more connected or more isolated? Explain your position with examples.**

**130+ model (about 260 words):** I think technology can do both, but overall, it makes people more connected, as long as we use it wisely.

On the positive side, technology has made it incredibly easy to stay in touch. Twenty years ago, calling someone in another country was expensive, so families who lived apart might speak only a few times a year. Today, we can make free video calls every day. For example, my brother works abroad, and we talk almost every evening. I can even see his children grow up, even though we live thousands of kilometers apart. Technology also helps people find communities with the same interests, like language exchange groups or support groups for new parents.

However, technology can also isolate people. Many of us spend hours scrolling on our phones, even when we're with family or friends. I've seen groups of friends at restaurants where everyone is looking at a screen instead of talking. Online relationships can also be shallow. Having hundreds of followers is not the same as having one friend who will help you when you're in trouble.

So I think the effect depends on how we use technology. If we use it to support real relationships, like arranging meetings or keeping in touch with distant relatives, it brings us closer. If we use it to replace real-life contact, it can make us lonely.

Personally, I try to follow a simple rule: no phones during meals. It's a small habit, but it helps me enjoy technology's benefits without losing the human connections that really matter.

**Notes:** a clear position with a condition, developed with personal examples on both sides, a turning point (*So I think the effect depends on…*) and a practical personal rule as a memorable ending.

## Speaking Sample 12 — Studying abroad

> **Some argue studying abroad is more valuable than studying at home. Do you agree?**

**130+ model (about 260 words):** I partly agree. Studying abroad can be more valuable than studying at home, but only for certain students and in certain situations.

The main advantage of studying abroad is personal growth. When students live in another country, they have to become independent very quickly. They manage their own money, solve everyday problems and adapt to a new culture. These experiences build confidence and maturity. Studying abroad also improves language skills much faster than classes at home, because students use the language every day. And it gives them an international network of friends and contacts, which can be very helpful in their future careers.

However, studying abroad is not always the best choice. First, it's very expensive. Tuition fees, rent and travel can cost much more than studying at home, and many families simply can't afford it. Second, some students find it very hard to be far from their families, and loneliness can affect their studies. Third, for some subjects, a degree from a good local university is just as valuable, especially if the student plans to work in their home country, where local qualifications and contacts may matter more.

So my view is that the value depends on the student's goals, personality and budget. For someone who wants an international career and feels ready to live independently, studying abroad can be a life-changing experience. But for someone who wants to work locally, or who can't afford it, a good education at home is an excellent choice.

In short, studying abroad offers unique benefits, but it's not automatically more valuable for everyone.

**Notes:** a qualified answer (*I partly agree*), three advantages, three ordered disadvantages, a conclusion that explains who benefits most, and a short final summary (*In short*).

## Speaking Sample 13 — Advice to your younger self

> **If you could give one piece of advice to your younger self, what would it be, and why?**

**130+ model (about 270 words):** If I could give one piece of advice to my younger self, I'd say: "Don't be so afraid of making mistakes."

When I was younger, especially as a teenager, I was very worried about what other people thought of me. In class, I often knew the answer to a question, but I didn't raise my hand because I was scared of being wrong. I also avoided trying new activities, like joining the school drama club or playing in a sports team, because I thought I wouldn't be good enough and people might laugh at me.

Looking back, I realize I missed many opportunities. The fear of failure stopped me from learning and from having fun. And the funny thing is that, as an adult, I've discovered that most people don't notice our mistakes as much as we think. They're usually too busy worrying about themselves.

I learned this lesson when I started my first job. My manager encouraged everyone to share ideas, even unfinished ones. At first, I was nervous, but when I finally spoke up, some of my ideas were actually used. And when my ideas weren't good, nobody judged me. I just learned something new.

That's why I'd tell my younger self that mistakes are a normal part of learning. Every skill I have now, from speaking English to cooking, I learned by making lots of mistakes first.

If I'd understood this earlier, I think I would have been more confident and enjoyed my school years much more. So that's my advice: be brave, try things and don't let the fear of mistakes hold you back.

**Notes:** states the advice immediately, explains it with specific memories, shows how the lesson was learned later, and ends by repeating the advice clearly; good use of reflective language (*Looking back*, *If I'd understood this earlier, I would have…*).

---

### Word counts

| Item | Level | Words |
|---|---|---|
| Photo 4 | 130+ | 53 |
| Photo 4 | 110 | 32 |
| Photo 4 | 85 | 14 |
| Photo 5 | 130+ | 51 |
| Photo 5 | 110 | 35 |
| Photo 5 | 85 | 15 |
| Photo 6 | 130+ | 50 |
| Photo 6 | 110 | 26 |
| Photo 6 | 85 | 13 |
| Photo 7 | 130+ | 49 |
| Photo 7 | 110 | 28 |
| Photo 7 | 85 | 12 |
| Photo 8 | 130+ | 53 |
| Photo 8 | 110 | 27 |
| Photo 8 | 85 | 15 |
| Photo 9 | 130+ | 51 |
| Photo 9 | 110 | 28 |
| Photo 9 | 85 | 11 |
| Photo 10 | 130+ | 52 |
| Photo 10 | 110 | 28 |
| Photo 10 | 85 | 12 |
| Photo 11 | 130+ | 52 |
| Photo 11 | 110 | 31 |
| Photo 11 | 85 | 11 |
| Photo 12 | 130+ | 50 |
| Photo 12 | 110 | 26 |
| Photo 12 | 85 | 13 |
| Photo 13 | 130+ | 53 |
| Photo 13 | 110 | 28 |
| Photo 13 | 85 | 12 |
| Photo 14 | 130+ | 52 |
| Photo 14 | 110 | 26 |
| Photo 14 | 85 | 11 |
| Photo 15 | 130+ | 55 |
| Photo 15 | 110 | 29 |
| Photo 15 | 85 | 13 |
| Photo 16 | 130+ | 51 |
| Photo 16 | 110 | 27 |
| Photo 16 | 85 | 9 |
| Photo 17 | 130+ | 53 |
| Photo 17 | 110 | 25 |
| Photo 17 | 85 | 12 |
| Photo 18 | 130+ | 52 |
| Photo 18 | 110 | 26 |
| Photo 18 | 85 | 11 |
| Photo 19 | 130+ | 50 |
| Photo 19 | 110 | 23 |
| Photo 19 | 85 | 11 |
| Photo 20 | 130+ | 53 |
| Photo 20 | 110 | 27 |
| Photo 20 | 85 | 11 |
| Photo 21 | 130+ | 51 |
| Photo 21 | 110 | 25 |
| Photo 21 | 85 | 10 |
| Interactive Writing 3 | 130+ | Part 1: 126 · Part 2: 61 |
| Interactive Writing 3 | 110 | Part 1: 61 · Part 2: 28 |
| Interactive Writing 3 | 85 | Part 1: 21 · Part 2: 6 |
| Interactive Writing 4 | 130+ | Part 1: 130 · Part 2: 56 |
| Interactive Writing 4 | 110 | Part 1: 61 · Part 2: 23 |
| Interactive Writing 4 | 85 | Part 1: 15 · Part 2: 6 |
| Interactive Writing 5 | 130+ | Part 1: 123 · Part 2: 61 |
| Interactive Writing 5 | 110 | Part 1: 54 · Part 2: 24 |
| Interactive Writing 5 | 85 | Part 1: 19 · Part 2: 6 |
| Interactive Writing 6 | 130+ | Part 1: 123 · Part 2: 60 |
| Interactive Writing 6 | 110 | Part 1: 48 · Part 2: 24 |
| Interactive Writing 6 | 85 | Part 1: 15 · Part 2: 5 |
| Interactive Writing 7 | 130+ | Part 1: 124 · Part 2: 59 |
| Interactive Writing 7 | 110 | Part 1: 50 · Part 2: 27 |
| Interactive Writing 7 | 85 | Part 1: 17 · Part 2: 8 |
| Interactive Writing 8 | 130+ | Part 1: 119 · Part 2: 63 |
| Interactive Writing 8 | 110 | Part 1: 47 · Part 2: 29 |
| Interactive Writing 8 | 85 | Part 1: 15 · Part 2: 4 |
| Interactive Writing 9 | 130+ | Part 1: 125 · Part 2: 52 |
| Interactive Writing 9 | 110 | Part 1: 50 · Part 2: 20 |
| Interactive Writing 9 | 85 | Part 1: 14 · Part 2: 6 |
| Interactive Writing 10 | 130+ | Part 1: 119 · Part 2: 56 |
| Interactive Writing 10 | 110 | Part 1: 47 · Part 2: 21 |
| Interactive Writing 10 | 85 | Part 1: 14 · Part 2: 4 |
| Interactive Writing 11 | 130+ | Part 1: 121 · Part 2: 57 |
| Interactive Writing 11 | 110 | Part 1: 51 · Part 2: 24 |
| Interactive Writing 11 | 85 | Part 1: 18 · Part 2: 7 |
| Interactive Writing 12 | 130+ | Part 1: 127 · Part 2: 54 |
| Interactive Writing 12 | 110 | Part 1: 45 · Part 2: 25 |
| Interactive Writing 12 | 85 | Part 1: 16 · Part 2: 6 |
| Interactive Writing 13 | 130+ | Part 1: 123 · Part 2: 53 |
| Interactive Writing 13 | 110 | Part 1: 52 · Part 2: 19 |
| Interactive Writing 13 | 85 | Part 1: 15 · Part 2: 6 |
| Interactive Writing 14 | 130+ | Part 1: 117 · Part 2: 57 |
| Interactive Writing 14 | 110 | Part 1: 44 · Part 2: 26 |
| Interactive Writing 14 | 85 | Part 1: 12 · Part 2: 7 |
| Writing Sample 3 | 130+ | 149 |
| Writing Sample 3 | 110 | 82 |
| Writing Sample 3 | 85 | 27 |
| Writing Sample 4 | 130+ | 149 |
| Writing Sample 4 | 110 | 72 |
| Writing Sample 4 | 85 | 23 |
| Writing Sample 5 | 130+ | 144 |
| Writing Sample 5 | 110 | 67 |
| Writing Sample 5 | 85 | 22 |
| Writing Sample 6 | 130+ | 146 |
| Writing Sample 6 | 110 | 73 |
| Writing Sample 6 | 85 | 22 |
| Writing Sample 7 | 130+ | 152 |
| Writing Sample 7 | 110 | 72 |
| Writing Sample 7 | 85 | 23 |
| Writing Sample 8 | 130+ | 152 |
| Writing Sample 8 | 110 | 75 |
| Writing Sample 8 | 85 | 24 |
| Writing Sample 9 | 130+ | 148 |
| Writing Sample 9 | 110 | 67 |
| Writing Sample 9 | 85 | 19 |
| Writing Sample 10 | 130+ | 138 |
| Writing Sample 10 | 110 | 64 |
| Writing Sample 10 | 85 | 17 |
| Writing Sample 11 | 130+ | 156 |
| Writing Sample 11 | 110 | 70 |
| Writing Sample 11 | 85 | 20 |
| Writing Sample 12 | 130+ | 149 |
| Writing Sample 12 | 110 | 59 |
| Writing Sample 12 | 85 | 18 |
| Writing Sample 13 | 130+ | 160 |
| Writing Sample 13 | 110 | 64 |
| Writing Sample 13 | 85 | 21 |
| Writing Sample 14 | 130+ | 139 |
| Writing Sample 14 | 110 | 58 |
| Writing Sample 14 | 85 | 20 |
| Speak About the Photo 2 | 130+ | 148 |
| Speak About the Photo 3 | 130+ | 147 |
| Speak About the Photo 4 | 130+ | 150 |
| Speak About the Photo 5 | 130+ | 142 |
| Speak About the Photo 6 | 130+ | 144 |
| Speak About the Photo 7 | 130+ | 146 |
| Speak About the Photo 8 | 130+ | 147 |
| Speak About the Photo 9 | 130+ | 149 |
| Speak About the Photo 10 | 130+ | 151 |
| Speak About the Photo 11 | 130+ | 143 |
| Speak About the Photo 12 | 130+ | 147 |
| Speak About the Photo 13 | 130+ | 142 |
| Speak About the Photo 14 | 130+ | 150 |
| Speak About the Photo 15 | 130+ | 141 |
| Speak About the Photo 16 | 130+ | 149 |
| Speak About the Photo 17 | 130+ | 148 |
| Speak About the Photo 18 | 130+ | 146 |
| Speak About the Photo 19 | 130+ | 144 |
| Read, Then Speak 2 | 130+ | 153 |
| Read, Then Speak 3 | 130+ | 152 |
| Read, Then Speak 4 | 130+ | 150 |
| Read, Then Speak 5 | 130+ | 153 |
| Read, Then Speak 6 | 130+ | 158 |
| Read, Then Speak 7 | 130+ | 152 |
| Read, Then Speak 8 | 130+ | 151 |
| Read, Then Speak 9 | 130+ | 164 |
| Read, Then Speak 10 | 130+ | 148 |
| Read, Then Speak 11 | 130+ | 148 |
| Read, Then Speak 12 | 130+ | 148 |
| Read, Then Speak 13 | 130+ | 156 |
| Speaking Sample 2 | 130+ | 248 |
| Speaking Sample 3 | 130+ | 256 |
| Speaking Sample 4 | 130+ | 250 |
| Speaking Sample 5 | 130+ | 258 |
| Speaking Sample 6 | 130+ | 246 |
| Speaking Sample 7 | 130+ | 255 |
| Speaking Sample 8 | 130+ | 249 |
| Speaking Sample 9 | 130+ | 249 |
| Speaking Sample 10 | 130+ | 271 |
| Speaking Sample 11 | 130+ | 256 |
| Speaking Sample 12 | 130+ | 261 |
| Speaking Sample 13 | 130+ | 268 |


# 4. Part C — Read and Select (the live words, one at a time)

*Rule (guide): one word at a time, click Yes for a real English word and No for a fake one, 5 seconds, no answer = wrong. A test shows 15–18 words and is adaptive.*

| Band | Real words | Fake words |
|---|---|---|
| A | music, window, winter, sister, kitchen, candle, garden, flower, basket, chair, friend, pencil, rabbit, apple, bread, house, water, river, school, table, morning, happy, yellow, pocket | splunt, plodkin, krelly, quembo, parvit, jinket, gippet, quilber, tewdle, lorbit, murnel, narvic, dorlet, grummel, bimmock, brimmet, crodge, dombit, cratell, fremble, pemble, flimper, jomber, glonket |
| B | purpose, discover, sincere, experience, improve, travel, market, decision, remember, environment, opportunity, measure, achieve, weather, government, generous, respond, benefit, quality, honest, familiar, protect, arrange, picture | murvane, rembold, lomberic, grendale, ordanic, wombrel, evantic, berrantic, sorvent, halvicent, vodric, ulmanic, pelvane, sprodge, nostrel, quandric, yarnest, condrel, jorvath, kelvary, quintrel, blornic, brimolic, tervane |
| C | susceptible, inevitable, persuasive, tangible, meticulous, reluctant, discern, versatile, notorious, cohesive, ephemeral, profound, scrutiny, resilient, ambiguous, ubiquitous, skeptical, prevalent, nuance, eloquent, articulate, threshold, coherent, pragmatic | pellucidate, quiddlesome, wendelo, blensome, tarnical, obstruvent, fendrolic, zealotrous, elucidorous, deliberous, garrulent, ambivature, vandrelose, sagacitous, perspicuant, quiescible, exorbicate, fastidion, judicorous, circumvane, tenebrient, resplendicate, brelmontic, contradicent |

# 5. Part D — New and fixed items

## Fill in the Blanks (18 fixed + 22 new)

*Rule (guide): one sentence, the second half of one word is missing, 20 seconds, the spelling must be right. AlmiDET split: the first ⌈n/2⌉ letters show.*

| Title | Sentence | Answer | Change |
|---|---|---|---|
| Three valleys — A5 | On a clear day you can see three valleys from the top of the moun\_\_\_\_. | moun**tain** | live, re-split |
| Something burning — A4 | He smelled something burning and ran downstairs to the kitc\_\_\_. | kitc**hen** | live, re-split |
| One stop too far — A3 | They were talking so hard that they got off the train at the wrong stat\_\_\_. | stat**ion** | live, re-split |
| A hand in the air — A2 | She put her hand up quickly and then realized she did not actually know the ans\_\_\_. | ans**wer** | live, wording changed |
| Nobody was paid — B5 | Not one of the people running the festival was paid; every single helper was a volun\_\_\_\_. | volun**teer** | live, re-split |
| The match that was called off — A1 | The referee called the match off an hour before kickoff because of the weat\_\_\_. | weat**her** | live, wording changed |
| Reefs under heat — C5 | Reefs already weakened by warmer water are far more suscep\_\_\_\_\_ to disease than healthy ones. | suscep**tible** | live, re-split |
| One witness is not enough — C4 | A single testimony proves nothing on its own; some independent source has to corrob\_\_\_\_\_ it. | corrob**orate** | live, re-split |
| A real but tiny saving — C2 | The saving was real, but set against the cost of the scheme it was practically negli\_\_\_\_\_. | negli**gible** | live, re-split |
| Reading the accounts — C1 | Given the state of the accounts by December, the collapse was not merely likely but inevi\_\_\_\_\_. | inevi**table** | live, re-split |
| The claim that did not survive — C6 | The claim sounded convincing in the press release and fell apart under serious scru\_\_\_\_. | scru**tiny** | live, re-split |
| Before the doctor arrived — B6 | The nurse wrote down his pulse and his temper\_\_\_\_\_ before the doctor arrived. | temper**ature** | live, re-split |
| Roadworks on the bridge — B4 | Road work on the only bridge brought the whole of the morning traf\_\_\_ to a standstill. | traf**fic** | live, wording changed |
| A wet August — B3 | Three weeks of rain in August ruined that year's harv\_\_\_. | harv**est** | live, re-split |
| Since she was seven — B2 | She has played in the same orchestra since she was seven, and always on the same instr\_\_\_\_\_. | instr**ument** | live, re-split |
| The case that collapsed — B1 | The judge dismissed the whole case on the second morning for lack of evid\_\_\_\_. | evid**ence** | live, re-split |
| Which meeting matters — A6 | Missing one of the weekly meetings would not matter, but Friday's is impor\_\_\_\_. | impor**tant** | live, re-split |
| Published as final — C3 | The department published the figures as settled when in fact they were still provis\_\_\_\_\_. | provis**ional** | live, re-split |
| A borrowed pen — A1 | Can I bor\_\_\_ your pen for a minute? Mine has stopped working. | bor**row** | new |
| The empty fridge — A2 | There was nothing in the fridge, so we went to the superm\_\_\_\_\_ after work. | superm**arket** | new |
| Too tired to cook — A3 | I was so tir\_\_ after the long journey that I went straight to bed. | tir**ed** | new |
| A noisy neighbor — A4 | Our neighbor plays loud music every night, and it is very diffi\_\_\_\_ to sleep. | diffi**cult** | new |
| The first snow — A5 | The children ran outside to play as soon as the first sn\_\_ began to fall. | sn**ow** | new |
| A missed call — A6 | I'm sorry I missed your call; my phone was in my bag and I didn't not\_\_\_ it. | not**ice** | new |
| Breakfast every day — A3 | Doctors say that eating a heal\_\_\_ breakfast helps you concentrate in the morning. | heal**thy** | new |
| A delayed flight — B1 | Our flight was dela\_\_\_ by three hours because of a storm over the airport. | dela**yed** | new |
| The quiet student — B2 | He rarely speaks in class, but his written work is always excel\_\_\_\_. | excel**lent** | new |
| An honest mistake — B3 | The shop assistant apolo\_\_\_\_\_ for the mistake and gave us a full refund. | apolo**gized** | new |
| Saving for a car — B4 | She has been saving caref\_\_\_\_ for two years to buy her first car. | caref**ully** | new |
| A crowded museum — B5 | The museum was so crow\_\_\_ on Sunday that we could hardly see the paintings. | crow**ded** | new |
| A new manager — B6 | The new manager wants to impr\_\_\_ communication between the different teams. | impr**ove** | new |
| Rising prices — B2 | The pri\_\_ of fresh vegetables has risen sharply since the beginning of the year. | pri**ce** | new |
| Fewer readers — B5 | Local newspapers have lost many read\_\_\_ as more people get their news online. | read**ers** | new |
| An uncertain forecast — C1 | Economists remain caut\_\_\_\_, as the recent growth may not continue next year. | caut**ious** | new |
| A balanced report — C2 | The report gives a bala\_\_\_\_ account of the debate, presenting both sides fairly. | bala**nced** | new |
| A fragile agreement — C3 | The agreement is frag\_\_\_, and a single dispute could easily cause it to collapse. | frag**ile** | new |
| An unexpected result — C4 | The results contra\_\_\_\_\_\_ the original theory, so the team had to rethink their approach. | contra**dicted** | new |
| A gradual decline — C5 | The population of the village has decl\_\_\_\_ steadily as young people move to the cities. | decl**ined** | new |
| A careful reader — C6 | A careful reader will notice that the author never expli\_\_\_\_\_ states her own opinion. | expli**citly** | new |
| An old habit — C1 | Old habits are notori\_\_\_\_\_ hard to break, even when people know they are harmful. | notori**ously** | new |

## Read and Complete (18 replaced + 7 new)

*Rule (guide): a paragraph; the title and the first and last sentences have no gaps; gaps are never next to each other; no proper nouns or acronyms; each word scored on its own.*

**Early on a Saturday — A1** (replaces the live item, 8 gaps)

Every Saturday, my family goes to the market. We lea\_\_ the house ear\_\_, before the stre\_\_\_ get busy. My mot\_\_\_ buys fresh bre\_\_ and fru\_\_, and my brot\_\_\_ always asks for a small ca\_\_. We usually get home before ten.

*Answers:* lea**ve**, ear**ly**, stre**ets**, mot**her**, bre**ad**, fru**it**, brot**her**, ca**ke**

**Where to find things out — A2** (replaces the live item, 8 gaps)

Our school has a small library on the first floor. It is op\_\_ every day unt\_\_ five o'clock. Stud\_\_\_\_ can read quie\_\_\_ there or bor\_\_\_ books for two wee\_\_. If you have a ques\_\_\_\_, the libra\_\_\_\_ is always happy to help. Many students do their homework there after class.

*Answers:* op**en**, unt**il**, Stud**ents**, quie**tly**, bor**row**, wee**ks**, ques**tion**, libra**rian**

**Behind the house — A3** (replaces the live item, 9 gaps)

There is a small garden behind our house. In spr\_\_\_, my father pla\_\_\_ tomatoes and bea\_\_ near the fen\_\_. My little sis\_\_\_ likes to wat\_\_ the flow\_\_\_ every even\_\_\_, and our cat sle\_\_\_ under the old apple tree. It is my favorite place to sit and read.

*Answers:* spr**ing**, pla**nts**, bea**ns**, fen**ce**, sis**ter**, wat**er**, flow**ers**, even**ing**, sle**eps**

**A week in the north — A4** (replaces the live item, 9 gaps)

Last summer, we spent a week in a small village in the north. The weat\_\_\_ was cool, so we wal\_\_\_ in the hil\_\_ almost every morn\_\_\_. In the after\_\_\_\_\_, we visi\_\_\_ small sho\_\_ and tri\_\_ the local fo\_\_. On the last day, it rained, so we stayed inside and played cards.

*Answers:* weat**her**, wal**ked**, hil**ls**, morn**ing**, after**noons**, visi**ted**, sho**ps**, tri**ed**, fo**od**

**Evening at home — A5** (replaces the live item, 10 gaps)

My evenings at home are usually quiet. After din\_\_\_, I wa\_\_ the dis\_\_\_ and che\_\_ my mess\_\_\_\_. Then I oft\_\_ read a bo\_\_ or wat\_\_ a prog\_\_\_ with my pare\_\_\_. I try to go to bed before eleven, because I start work early.

*Answers:* din**ner**, wa**sh**, dis**hes**, che**ck**, mess**ages**, oft**en**, bo**ok**, wat**ch**, prog**ram**, pare**nts**

**The new bus route — A6** (replaces the live item, 10 gaps)

The city has started a new bus route near my apartment. Before, I had to wa\_\_ for twenty minu\_\_\_ to the near\_\_\_ stop. Now the bus sto\_\_ right outside my buil\_\_\_\_, and it com\_\_ every ten minu\_\_\_. The jour\_\_\_ to work is shor\_\_\_, and I arr\_\_\_ less tired. I hope the city keeps this route for a long time.

*Answers:* wa**lk**, minu**tes**, near**est**, sto**ps**, buil**ding**, com**es**, minu**tes**, jour**ney**, shor**ter**, arr**ive**

**The mill by the water — B1** (replaces the live item, 10 gaps)

An old stone mill stands beside the river at the edge of our town. For more than a cent\_\_\_, it prod\_\_\_\_ flour for the surrou\_\_\_\_\_ farms, using the pow\_\_ of the wat\_\_ to turn its heavy whe\_\_. When modern facto\_\_\_\_ appeared, the mill slo\_\_\_ lost its custo\_\_\_\_ and fina\_\_\_ closed. Today, it has been restored as a small museum that teaches children about local history.

*Answers:* cent**ury**, prod**uced**, surrou**nding**, pow**er**, wat**er**, whe**el**, facto**ries**, slo**wly**, custo**mers**, fina**lly**

**How soil holds water — B2** (replaces the live item, 10 gaps)

Healthy soil works a little like a sponge. It is fu\_\_ of tiny spa\_\_\_ between parti\_\_\_\_, and these spa\_\_\_ store water after it rai\_\_. Soil that cont\_\_\_\_ a lot of orga\_\_\_ material, such as dead lea\_\_\_, can ho\_\_ much more water than san\_\_ soil. This is why gardeners often add compost before they plant anything.

*Answers:* fu**ll**, spa**ces**, parti**cles**, spa**ces**, rai**ns**, cont**ains**, orga**nic**, lea**ves**, ho**ld**, san**dy**

**Where towns began — B3** (replaces the live item, 12 gaps)

Many of the oldest towns in the world grew up beside rivers. Rivers prov\_\_\_\_ fresh water for drin\_\_\_\_ and farm\_\_\_, and they were also impor\_\_\_\_ routes for tra\_\_. Goods could be mov\_\_ by bo\_\_ much more eas\_\_\_ than over rou\_\_ roads. Over time, small settle\_\_\_\_\_ became bu\_\_ markets, and some of them devel\_\_\_\_ into great cities. Even today, many capital cities still stand on the banks of a river.

*Answers:* prov**ided**, drin**king**, farm**ing**, impor**tant**, tra**de**, mov**ed**, bo**at**, eas**ily**, rou**gh**, settle**ments**, bu**sy**, devel**oped**

**First week of rehearsals — B4** (replaces the live item, 12 gaps)

The first week of rehearsals for a new play is always exciting. On the first day, the act\_\_\_ sit toge\_\_\_\_ and read the who\_\_ script aloud. The dire\_\_\_\_ explains her ide\_\_ about the chara\_\_\_\_\_, and the desig\_\_\_\_ show ear\_\_ drawings of the cost\_\_\_\_. By the end of the week, the act\_\_\_ have usua\_\_\_ started to lea\_\_ their lines. Opening night is still two months away.

*Answers:* act**ors**, toge**ther**, who**le**, dire**ctor**, ide**as**, chara**cters**, desig**ners**, ear**ly**, cost**umes**, act**ors**, usua**lly**, lea**rn**

**After the wet winters — B5** (replaces the live item, 15 gaps)

After three unusually wet winters, the farmers in the valley have changed the way they work. Seve\_\_\_ fields floo\_\_\_ so oft\_\_ that the cro\_\_ rotted before harv\_\_\_. Many farm\_\_\_ have now plan\_\_\_ grass for anim\_\_\_ instead, because it surv\_\_\_\_ wet condi\_\_\_\_\_ much bet\_\_\_. Others have du\_ new chan\_\_\_\_ to car\_\_ water away from their la\_\_. The changes are expensive, but most farmers believe they had no choice.

*Answers:* Seve**ral**, floo**ded**, oft**en**, cro**ps**, harv**est**, farm**ers**, plan**ted**, anim**als**, surv**ives**, condi**tions**, bet**ter**, du**g**, chan**nels**, car**ry**, la**nd**

**When lessons moved online — B6** (replaces the live item, 14 gaps)

When schools suddenly moved their lessons online, many teachers had to learn new skills very quickly. Some had nev\_\_ used video cal\_\_ before, and the fir\_\_ few wee\_\_ were diffi\_\_\_\_. Students with\_\_\_ a reli\_\_\_\_ internet conne\_\_\_\_\_ often mis\_\_\_ important less\_\_\_. However, many teac\_\_\_\_ discovered useful too\_\_ that they conti\_\_\_\_ to use after class\_\_\_\_\_ reopened. Online learning did not replace schools, but it changed how many of them teach.

*Answers:* nev**er**, cal**ls**, fir**st**, wee**ks**, diffi**cult**, with**out**, reli**able**, conne**ction**, mis**sed**, less**ons**, teac**hers**, too**ls**, conti**nued**, class**rooms**

**What survives review — C1** (replaces the live item, 14 gaps)

In science, a new result is rarely accepted the moment it is published. Other researchers fir\_\_ examine the meth\_\_\_, question the assump\_\_\_\_\_ and, whe\_\_ possible, rep\_\_\_ the exper\_\_\_\_\_ themselves. A find\_\_\_ that can\_\_\_ be repro\_\_\_\_\_ is usua\_\_\_ treated with caut\_\_\_, however exci\_\_\_\_ it see\_\_\_ at fir\_\_. This slow process can be frustrating, but it is one of the main reasons scientific knowledge is reliable.

*Answers:* fir**st**, meth**ods**, assump**tions**, whe**re**, rep**eat**, exper**iment**, find**ing**, can**not**, repro**duced**, usua**lly**, caut**ion**, exci**ting**, see**med**, fir**st**

**Wider roads, slower traffic — C2** (replaces the live item, 13 gaps)

Building wider roads seems like an obvious way to reduce traffic. In prac\_\_\_\_, the eff\_\_\_ is oft\_\_ temporary. When a road is wide\_\_\_, journeys bec\_\_\_ faster for a whi\_\_, which encou\_\_\_\_\_ more peo\_\_\_ to dri\_\_. Within a few yea\_\_, the addit\_\_\_\_\_ lanes are frequ\_\_\_\_\_ as crow\_\_\_ as the old ones. Transport planners call this pattern induced demand.

*Answers:* prac**tice**, eff**ect**, oft**en**, wide**ned**, bec**ome**, whi**le**, encou**rages**, peo**ple**, dri**ve**, yea**rs**, addit**ional**, frequ**ently**, crow**ded**

**Reefs under pressure — C3** (replaces the live item, 16 gaps)

Coral reefs cover only a tiny fraction of the ocean floor, yet they support an enormous variety of marine life. Unfortu\_\_\_\_\_\_, they are extre\_\_\_\_ sensitive to chan\_\_\_ in temper\_\_\_\_\_. When the wat\_\_ becomes too wa\_\_, corals exp\_\_ the alg\_\_ that prov\_\_\_ them with fo\_\_, and they gradu\_\_\_\_ turn white. Reefs can reco\_\_\_ if condi\_\_\_\_\_ improve, but repe\_\_\_\_ heat mak\_\_ recovery much har\_\_\_. Protecting them therefore requires action both locally and globally.

*Answers:* Unfortu**nately**, extre**mely**, chan**ges**, temper**ature**, wat**er**, wa**rm**, exp**el**, alg**ae**, prov**ide**, fo**od**, gradu**ally**, reco**ver**, condi**tions**, repe**ated**, mak**es**, har**der**

**Screens in the classroom — C4** (replaces the live item, 16 gaps)

Few topics divide parents and teachers as sharply as the use of screens in the classroom. Suppo\_\_\_\_\_ argue that digi\_\_\_ devices give stud\_\_\_\_ access to a remar\_\_\_\_\_ range of resou\_\_\_\_. Critics, howe\_\_\_, worry that cons\_\_\_\_ notifications dam\_\_\_ concentration and red\_\_\_ the qual\_\_\_ of discu\_\_\_\_\_. Recent stud\_\_\_ suggest that the ans\_\_\_ depends larg\_\_\_ on how the devi\_\_\_ are us\_\_. In the end, a tablet is only as useful as the lesson it supports.

*Answers:* Suppo**rters**, digi**tal**, stud**ents**, remar**kable**, resou**rces**, howe**ver**, cons**tant**, dam**age**, red**uce**, qual**ity**, discu**ssion**, stud**ies**, ans**wer**, larg**ely**, devi**ces**, us**ed**

**The archivist's caution — C5** (replaces the live item, 15 gaps)

Archivists are often more cautious than the historians who rely on their collections. A docu\_\_\_\_ may app\_\_\_ authentic, yet its ori\_\_\_ can be surpri\_\_\_\_\_\_ difficult to estab\_\_\_\_. Archivists there\_\_\_\_ record exac\_\_\_ where each it\_\_ came from, who own\_\_ it and how it was acqu\_\_\_\_. Without this inform\_\_\_\_\_, even a genu\_\_\_ letter los\_\_ much of its val\_\_ as evid\_\_\_\_. Their patience protects historians from building arguments on uncertain foundations.

*Answers:* docu**ment**, app**ear**, ori**gin**, surpri**singly**, estab**lish**, there**fore**, exac**tly**, it**em**, own**ed**, acqu**ired**, inform**ation**, genu**ine**, los**es**, val**ue**, evid**ence**

**Size is not importance — C6** (replaces the live item, 16 gaps)

It is tempting to assume that the largest organizations are also the most influential. History, however, offers many counterexamples. Relat\_\_\_\_\_ small gro\_\_\_ of commi\_\_\_\_ individuals have repea\_\_\_\_\_ shaped pub\_\_\_ debate, somet\_\_\_\_ achieving chan\_\_\_ that much lar\_\_\_ institutions fai\_\_\_ to bri\_\_ about. Their influ\_\_\_\_ usually depe\_\_\_\_ less on numb\_\_\_ than on clar\_\_\_ of purp\_\_\_, persistence and tim\_\_\_. Size, in other words, is a resource, but it is not the same thing as importance.

*Answers:* Relat**ively**, gro**ups**, commi**tted**, repea**tedly**, pub**lic**, somet**imes**, chan**ges**, lar**ger**, fai**led**, bri**ng**, influ**ence**, depe**nded**, numb**ers**, clar**ity**, purp**ose**, tim**ing**

**The neighborhood garden — A3** (new, 8 gaps)

A new garden opened in our neighborhood last spring. Peo\_\_\_ living nea\_\_\_ can gr\_\_ their own veget\_\_\_\_\_ there. Ea\_\_ family has a sma\_\_ area, and ever\_\_\_\_ shares the too\_\_. On weekends, children help their parents water the plants.

*Answers:* Peo**ple**, nea**rby**, gr**ow**, veget**ables**, Ea**ch**, sma**ll**, ever**yone**, too**ls**

**A cold morning — A5** (new, 11 gaps)

It was very cold when I woke up this morning. The wind\_\_\_ were whi\_\_ with fro\_\_, and I could se\_ my bre\_\_\_ in the kitc\_\_\_. I ma\_\_ a hot dri\_\_ and wai\_\_\_ for the heat\_\_\_ to sta\_\_. When I finally went outside, the whole street was covered in ice.

*Answers:* wind**ows**, whi**te**, fro**st**, se**e**, bre**ath**, kitc**hen**, ma**de**, dri**nk**, wai**ted**, heat**ing**, sta**rt**

**The lost umbrella — B2** (new, 10 gaps)

Last week, I left my umbrella on the train. I didn't not\_\_\_ until I reac\_\_\_ the off\_\_\_ and it star\_\_\_ to ra\_\_. Later, I cal\_\_\_ the stat\_\_\_, and a frie\_\_\_\_ assistant told me that some\_\_\_ had han\_\_\_ it in. I collected it the next morning and thanked the staff.

*Answers:* not**ice**, reac**hed**, off**ice**, star**ted**, ra**in**, cal**led**, stat**ion**, frie**ndly**, some**one**, han**ded**

**Learning to cook — B4** (new, 13 gaps)

Many young adults leave home without knowing how to cook. At first, they often rely on rea\_\_ meals or take\_\_\_, which can be expen\_\_\_\_ and unhea\_\_\_\_. Learning a few sim\_\_\_ recipes can cha\_\_\_ this quic\_\_\_. Dishes such as sou\_\_, pasta and stir-fries requ\_\_\_ little equip\_\_\_\_ and can be prep\_\_\_\_ in und\_\_ half an ho\_\_. Once people feel confident in the kitchen, they usually save money and eat better.

*Answers:* rea**dy**, take**out**, expen**sive**, unhea**lthy**, sim**ple**, cha**nge**, quic**kly**, sou**ps**, requ**ire**, equip**ment**, prep**ared**, und**er**, ho**ur**

**Why bees matter — B6** (new, 19 gaps)

Bees are small, but they play an enormous role in our food supply. As they mo\_\_ between flow\_\_\_ collecting nec\_\_\_, they car\_\_ pollen from one pla\_\_ to anot\_\_\_. This proc\_\_\_, called pollin\_\_\_\_\_, allows ma\_\_ fruits and veget\_\_\_\_\_ to gr\_\_. In rec\_\_\_ years, bee popula\_\_\_\_\_ have fal\_\_\_ in seve\_\_\_ regions, par\_\_\_ because of pesti\_\_\_\_\_ and the lo\_\_ of wi\_\_ habitats. Many cities now encourage residents to plant flowers that bees can use.

*Answers:* mo**ve**, flow**ers**, nec**tar**, car**ry**, pla**nt**, anot**her**, proc**ess**, pollin**ation**, ma**ny**, veget**ables**, gr**ow**, rec**ent**, popula**tions**, fal**len**, seve**ral**, par**tly**, pesti**cides**, lo**ss**, wi**ld**

**The value of sleep — C2** (new, 21 gaps)

For a long time, sleep was seen as wasted time. Modern research has largely changed that view. Dur\_\_\_ sleep, the bra\_\_ organizes memo\_\_\_\_, removes was\_\_ products and prep\_\_\_\_ for the follo\_\_\_\_ day. Peo\_\_\_ who regul\_\_\_\_ sleep too lit\_\_\_ tend to ma\_\_ more mist\_\_\_\_, react more slo\_\_\_ and stru\_\_\_\_ to cont\_\_\_ their emot\_\_\_\_. Over ti\_\_, a la\_\_ of sle\_\_ is also lin\_\_\_ to seri\_\_\_ health prob\_\_\_\_. Sleep, it turns out, is one of the most productive things we do.

*Answers:* Dur**ing**, bra**in**, memo**ries**, was**te**, prep**ares**, follo**wing**, Peo**ple**, regul**arly**, lit**tle**, ma**ke**, mist**akes**, slo**wly**, stru**ggle**, cont**rol**, emot**ions**, ti**me**, la**ck**, sle**ep**, lin**ked**, seri**ous**, prob**lems**

**Trust in statistics — C4** (new, 16 gaps)

Statistics are powerful because they appear objective. Yet the same figures can tell very different stories depending on how they are presented. A ri\_\_ from one ca\_\_ to two can be descr\_\_\_\_ accurately as a hund\_\_\_ percent incr\_\_\_\_, although the act\_\_\_ change is ti\_\_. Similarly, an aver\_\_\_ can hi\_\_ enormous differ\_\_\_\_\_ between gro\_\_\_. Careful read\_\_\_ therefore ask how the numb\_\_\_ were colle\_\_\_\_, what was comp\_\_\_\_ and what was le\_\_ out. Healthy skepticism is not the same as rejecting evidence.

*Answers:* ri**se**, ca**se**, descr**ibed**, hund**red**, incr**ease**, act**ual**, ti**ny**, aver**age**, hi**de**, differ**ences**, gro**ups**, read**ers**, numb**ers**, colle**cted**, comp**ared**, le**ft**

## Listen and Type (22 new)

*Rule (guide): hear a sentence up to 3 times, type exactly what you hear, 1 minute; spelling and punctuation count.*

New guidance text: "Spelling and punctuation count: the closer the typed sentence is to the one you heard, the higher the score."

| Title | Sentence |
|---|---|
| Short sentence — A7 | What time does the next bus leave? |
| Short sentence — A8 | My brother works in a small bakery. |
| Short sentence — A9 | Please close the door when you leave. |
| Short sentence — A10 | We had pizza for dinner last night. |
| Short sentence — A11 | Is there a bank near the station? |
| Short sentence — A12 | It's too cold to go swimming today. |
| Short sentence — A13 | I usually drink tea in the morning. |
| Everyday sentence — B7 | Could you send me the report before the meeting on Friday? |
| Everyday sentence — B8 | The museum is free on the first Sunday of every month. |
| Everyday sentence — B9 | I think online classes are more convenient, but they can feel lonely. |
| Everyday sentence — B10 | If it rains tomorrow, we'll have the party indoors. |
| Everyday sentence — B11 | She has lived in three different countries since she finished school. |
| Everyday sentence — B12 | Do you know whether the library is open during the holidays? |
| Everyday sentence — B13 | The new shopping center has made parking in town much more difficult. |
| Everyday sentence — B14 | We were planning to walk, but in the end we took a taxi. |
| Longer sentence — C7 | Although the project was expensive, most residents agreed that it was worth the investment. |
| Longer sentence — C8 | The committee postponed its decision until more reliable data became available. |
| Longer sentence — C9 | Researchers have found that regular exercise can significantly improve long-term memory. |
| Longer sentence — C10 | Had we known about the delay, we would have booked a later train. |
| Longer sentence — C11 | The author argues that public libraries remain essential, even in a digital age. |
| Longer sentence — C12 | Few people realize how much water is needed to produce a single cotton shirt. |
| Longer sentence — C13 | Unless the company changes its policy, many experienced employees are likely to leave. |

## Interactive Listening

*Rule (guide): Listen and Complete (3–4 sentences about the scenario, a missing part each, the idea is scored, the scenario can be replayed), then Listen and Respond (5–6 lines, each heard once), then a 75-second written summary.*

### Listen and Complete for the 12 live conversations

**Surprise birthday plan**

- Leo is organizing a [surprise party] for Mia on Saturday. *(accepted: surprise party; surprise birthday party; party)*
- Leo asks Sam to bring [the cake] at around seven. *(accepted: the cake; a cake; cake)*
- Mia thinks that they are only having [a quiet dinner]. *(accepted: a quiet dinner; quiet dinner; dinner)*

**Library book renewal**

- Each book can be renewed [once] for two more weeks. *(accepted: once; one time)*
- A book cannot be renewed if [someone else has requested it]. *(accepted: someone else has requested it; another person has asked for it; it is requested; someone reserved it)*
- Returning a book late means paying [a small fee]. *(accepted: a small fee; a fee; a fine)*

**Professor office hours**

- Professor Reed's office hours are on [Tuesday and Thursday afternoons]. *(accepted: Tuesday and Thursday afternoons; Tuesdays and Thursdays; Tuesday and Thursday)*
- If those times are not convenient, students can [send an email] to arrange another time. *(accepted: send an email; email the professor; email her; email him; email)*
- Quick questions can be asked [after class] at the front of the lecture hall. *(accepted: after class; after the lecture; after the class)*

**Splitting the grocery bill**

- Dana paid for most of the groceries [on her card]. *(accepted: on her card; with her card; by card)*
- Dana thinks her roommate owes her about [ninety dollars] for food. *(accepted: ninety dollars; 90 dollars; $90; ninety)*
- Dana also paid for [the cleaning supplies]. *(accepted: the cleaning supplies; cleaning supplies; cleaning things)*

**Rescheduling a dentist appointment**

- The clinic is calling to confirm a [check-up] on Friday at ten. *(accepted: check-up; checkup; dental check-up; appointment)*
- If Friday does not work, the appointment can be moved to [the following week]. *(accepted: the following week; next week; the next week)*
- The patient should remember to bring [their insurance card]. *(accepted: their insurance card; an insurance card; insurance card; insurance details)*

**Helping a friend move**

- Chris has rented [a small van] for the move. *(accepted: a small van; a van; van)*
- Chris needs help carrying [the furniture]. *(accepted: the furniture; furniture; heavy furniture)*
- After the move, Chris will buy [pizza] for everyone. *(accepted: pizza; lunch; food)*

**Weekend-trip budget**

- Sharing a cabin four ways is [cheaper than two hotel rooms]. *(accepted: cheaper than two hotel rooms; cheaper than hotels; cheaper)*
- If they choose the cabin, they will have to [share the cooking]. *(accepted: share the cooking; cook together; do their own cooking; cook)*
- Fuel and food will cost about [eighty] each. *(accepted: eighty; 80; eighty dollars)*

**Course-registration clash**

- The student's statistics lecture clashes with [a required seminar]. *(accepted: a required seminar; the required seminar; a seminar; the seminar)*
- One option is to switch to [the evening statistics section]. *(accepted: the evening statistics section; the evening section; an evening class; evening statistics)*
- The other option is to [defer the seminar] to next semester. *(accepted: defer the seminar; delay the seminar; take the seminar later; postpone the seminar)*

**Apartment viewing**

- The flat has one bedroom and a [south-facing balcony]. *(accepted: south-facing balcony; balcony; sunny balcony)*
- The rent includes water but not [electricity]. *(accepted: electricity; power; the electricity bill)*
- The landlord wants a deposit of [two months' rent] and references. *(accepted: two months' rent; two months; 2 months)*

**First-day onboarding**

- IT will give the new employee [a laptop and a security badge]. *(accepted: a laptop and a security badge; a laptop and a badge; laptop and badge)*
- The new employee must complete [two compliance modules]. *(accepted: two compliance modules; two modules; compliance training; 2 modules)*
- The modules must be finished by [the end of the week]. *(accepted: the end of the week; end of the week; Friday; this week)*

**Group project — booking the study room**

- Maya booked a study room in the library for [tomorrow at four]. *(accepted: tomorrow at four; four o'clock tomorrow; tomorrow at 4; four tomorrow)*
- The room is only available until [five-thirty]. *(accepted: five-thirty; 5:30; half past five)*
- Maya asks Sam to bring a laptop and [the notes from last week]. *(accepted: the notes from last week; last week's notes; the notes; notes)*

**Misdelivered package**

- A delivery driver left [a big box] for Jordan with Priya. *(accepted: a big box; a box; a package; a parcel)*
- Priya will be home [after six]. *(accepted: after six; after 6; this evening; after six o'clock)*
- Because the box is heavy, Jordan should [bring a friend]. *(accepted: bring a friend; bring someone to help; get help; bring help)*

### 7 new academic conversations

#### Studying for the biology exam (student-student)

*You are Alex. A voice message from a classmate about exam preparation. Register: casual. Speaker: Jamie.*

**Scenario (audio):** Hi Alex, it's Jamie from biology. The final exam is in two weeks, and I'm honestly a bit worried about the genetics chapters. I was thinking we could form a small study group with Lena. Maybe we could meet three times before the exam, in the library after class? We could each prepare one topic and teach it to the others. Call me back!

**Listen and Complete:**

- Jamie is worried about the [genetics chapters] in the final exam. *(accepted: genetics chapters; genetics; the genetics part)*
- Jamie suggests forming a study group with [Lena]. *(accepted: Lena)*
- Each person would prepare [one topic] and teach it to the others. *(accepted: one topic; a topic; one chapter)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ Hi Jamie, I got your message — a study group sounds like a great idea.
    - ✘ Hi Jamie, I got your message, but I've already finished studying the genetics chapters on my own, so I won't need a group.
    - ✘ Hey Jamie, sure, a study group with Lena could work, but I'd rather we meet only once, the night before the exam.
- **Jamie:** Great! Which days work best for you? I'm free on Mondays, Wednesdays and Thursdays.
    - ✔ Mondays and Thursdays are best for me — I have a lab on Wednesdays.
    - ✘ Tuesdays are best for me, since I have a lab on Mondays and Thursdays all afternoon.
    - ✘ Thursdays work, but could we meet in the morning before class instead of the library?
- **Jamie:** Perfect. Which topic would you like to prepare? I can take cell division.
    - ✔ I'll take inheritance patterns, since I found that part quite interesting.
    - ✘ I'll take cell division too, so that we both know it really well.
    - ✘ Could you and Lena prepare the topics while I organize the snacks for each meeting?
- **Jamie:** Sounds good. Should we also do a practice test together at the last meeting?
    - ✔ Yes, that would be really useful — I'll look for past exam questions.
    - ✘ I'd rather skip it — I always do badly on practice tests, so they just make me nervous.
    - ✘ Yes, and let's invite the whole class, so the professor can check our answers.
- **Jamie:** Brilliant. I'll message Lena tonight and book a room in the library.
    - ✔ Thanks — let me know the room number, and I'll see you on Monday.
    - ✘ Thanks — but please book the room for Wednesday, since that's the day that suits me best.
    - ✘ Great, and could you also ask Lena to prepare my topic for me?

**Summary key points:** who: two biology classmates, Jamie and Alex (with Lena); purpose: prepare for the final exam in two weeks; plan: study group meets Mondays and Thursdays in the library; each teaches one topic; extras: Alex takes inheritance patterns and finds past questions; practice test at the last meeting

**Reference summary (67 words):** Jamie, a biology classmate, suggests that Alex join a study group with Lena to prepare for the final exam in two weeks. They agree to meet on Mondays and Thursdays in the library. Each person will teach one topic: Jamie will prepare cell division, and Alex will take inheritance patterns. They will also do a practice test at the last meeting, and Jamie will book the room.

#### Borrowing notes after missing class (student-student)

*You are a student. Asking a classmate for help after being ill. Register: casual. Speaker: Omar.*

**Scenario (audio):** Hey, I heard you were sick last week. You missed two economics lectures and the first seminar. The professor talked a lot about supply and demand, and she gave us a short assignment that's due next Friday. I took quite detailed notes, so I can share them with you if you want. Just let me know.

**Listen and Complete:**

- The student missed two lectures and [the first seminar]. *(accepted: the first seminar; a seminar; the seminar)*
- The lectures were mainly about [supply and demand]. *(accepted: supply and demand; supply; demand)*
- There is a short assignment due [next Friday]. *(accepted: next Friday; Friday; on Friday)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ Thanks, Omar — I'd really appreciate it if you could share your notes.
    - ✘ Thanks, Omar, but I already got the notes from the professor, so I just need the assignment details.
    - ✘ Hi Omar, yes, I was sick, but I think I only missed one lecture, so it's not a big problem.
- **Omar:** No problem. Do you want me to email them, or shall we meet so I can explain a few things?
    - ✔ Could we meet? Some of the graphs might be hard to follow on my own.
    - ✘ Just email them, thanks — I'm sure the graphs will be easy, so there's no need to meet.
    - ✘ Let's meet next month, after the assignment is due, when we both have more free time.
- **Omar:** Sure. I'm free tomorrow after two. Is the café next to the library okay?
    - ✔ That's perfect — I'll be there at two, and I'll buy the coffee.
    - ✘ Two is fine, but could we meet inside the library instead? The café is usually too noisy for me.
    - ✘ Tomorrow doesn't work for me; how about the day after the assignment is due?
- **Omar:** Great. Have you looked at the assignment yet? It's only about five hundred words.
    - ✔ Not yet, but I'll read the instructions tonight so I can ask you questions tomorrow.
    - ✘ Yes, I finished it last night — it was about inflation, right?
    - ✘ No, and I don't think I'll do it, since I was sick and the professor will understand.
- **Omar:** Good idea. And don't worry — you haven't missed anything that you can't catch up on.
    - ✔ That's a relief. Thanks again, Omar — see you tomorrow.
    - ✘ Thanks, Omar. I'll see you at the café on Friday, then.
    - ✘ Great. Could you also write the assignment for me, since you understand it better?

**Summary key points:** who: a student who was ill and classmate Omar; problem: missed two economics lectures and the first seminar; plan: meet tomorrow at two in the café next to the library to go through Omar's notes; next: the student reads the 500-word assignment instructions tonight (due next Friday)

**Reference summary (62 words):** Omar tells a classmate who was ill that they missed two economics lectures about supply and demand and the first seminar, and that a short assignment is due next Friday. He offers his notes, and they agree to meet tomorrow at two in the café next to the library so he can explain them. The student will read the assignment instructions tonight.

#### Dividing the lab report (student-student)

*You are Priyanka. Two lab partners after a chemistry practical. Register: casual. Speaker: Tom.*

**Scenario (audio):** So, the lab report is due on Monday at nine, and it has four sections: the introduction, the method, the results and the discussion. I recorded all the measurements, so I could do the results section and the graphs. Maybe you could write the introduction and the method? Then we can do the discussion together on Sunday.

**Listen and Complete:**

- The lab report is due on [Monday at nine]. *(accepted: Monday at nine; Monday morning; Monday; Monday at 9)*
- Tom offers to write the results section and [the graphs]. *(accepted: the graphs; graphs; the charts)*
- They plan to write [the discussion] together on Sunday. *(accepted: the discussion; discussion; the discussion section)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ That sounds fair — I'll write the introduction and the method.
    - ✘ I'd rather do the results and the graphs, so could you write the introduction and the method instead?
    - ✘ Sounds good, and I'll also write the discussion on my own, so we don't need to meet.
- **Tom:** Great. For the introduction, we need at least three sources. Do you know where to find them?
    - ✔ I'll use the library database — the professor recommended it in the first lecture.
    - ✘ I'll use the textbook only — one good source should be enough for an introduction.
    - ✘ I'll ask you to find them, since you know the library better than I do.
- **Tom:** Good. When do you think you can send me your sections?
    - ✔ By Saturday evening, so you have time to read them before we meet.
    - ✘ Probably on Monday morning, just before nine, if I have time.
    - ✘ I'll send them on Sunday at eleven, when we meet.
- **Tom:** Perfect. Where should we meet on Sunday to write the discussion?
    - ✔ How about the study room on the second floor of the library, at eleven?
    - ✘ Let's meet on Monday morning instead, before we hand it in.
    - ✘ How about my apartment at midnight? I'm usually busy during the day.
- **Tom:** Eleven works. I'll bring my laptop with the graphs.
    - ✔ Great — see you there, and I'll bring my notes from the practical.
    - ✘ Okay, but please bring the introduction too, since you're writing that part.
    - ✘ Great, I'll bring the graphs as well, so we have two copies.

**Summary key points:** who: chemistry lab partners Tom and Priyanka; task: a four-section lab report due Monday at nine; split: Tom does results and graphs; Priyanka does introduction and method (with three library sources), sent by Saturday evening; plan: write the discussion together on Sunday at eleven in the library study room

**Reference summary (64 words):** Tom and Priyanka, chemistry lab partners, plan their lab report, which is due on Monday at nine. Tom will write the results and make the graphs, and Priyanka will write the introduction and the method, using sources from the library database, and send them by Saturday evening. They will meet on Sunday at eleven in a library study room to write the discussion together.

#### A part-time job offer (student-student)

*You are Sam. A friend asks for advice about work and study. Register: casual. Speaker: Nina.*

**Scenario (audio):** Hi Sam, can I ask your advice? The campus bookstore has offered me a part-time job, about fifteen hours a week. The money would really help with my rent, but I'm worried about my grades. Last semester, I already found it hard to finish all my assignments on time. You worked last year, didn't you? How did you manage it?

**Listen and Complete:**

- Nina has been offered a job at [the campus bookstore]. *(accepted: the campus bookstore; the bookstore; the bookstore on campus)*
- The job would be about [fifteen hours] a week. *(accepted: fifteen hours; 15 hours; fifteen)*
- Nina needs the money to help pay [her rent]. *(accepted: her rent; rent; the rent)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ Sure, Nina. I worked ten hours a week last year, and it was manageable with good planning.
    - ✘ Sure, Nina. Actually, I never worked during the semester, so I can't really help.
    - ✘ Of course — you should take it, because money is always more important than grades.
- **Nina:** Ten hours sounds better than fifteen. Do you think I could ask for fewer hours?
    - ✔ It's worth asking — many campus jobs are flexible, especially during exams.
    - ✘ I wouldn't ask — employers usually withdraw an offer if you ask for changes.
    - ✘ Yes, ask for twenty hours instead, so you can earn even more.
- **Nina:** Good point. How did you organize your week when you were working?
    - ✔ I planned my study time first and then fitted my shifts around it.
    - ✘ I worked first and then studied whenever I had some time left over.
    - ✘ I did all my studying on weekends, so I could work every weekday evening.
- **Nina:** That makes sense. Should I talk to my academic advisor before I decide?
    - ✔ Yes, that's a good idea — they can tell you how many hours other students usually manage.
    - ✘ No need — just accept the job today before someone else takes it.
    - ✘ Yes, but wait until after the semester, when they're less busy.
- **Nina:** Okay, I'll email my advisor today and ask the bookstore about ten hours. Thanks, Sam!
    - ✔ You're welcome — let me know what they say.
    - ✘ Don't thank me; I'm sure they'll give you fifteen hours anyway.
    - ✘ No problem — and tell your advisor I said hello.

**Summary key points:** who: two students, Nina and Sam; situation: Nina offered 15 hours a week at the campus bookstore; needs rent money but worried about grades; advice: Sam worked 10 hours a week; ask for fewer hours; plan study first, then shifts; next: Nina emails her advisor today and asks the bookstore about 10 hours

**Reference summary (65 words):** Nina asks Sam for advice because the campus bookstore has offered her a part-time job of about fifteen hours a week. She needs the money for rent but is worried about her grades. Sam explains that working ten hours a week was manageable when study time was planned first. Nina decides to ask the bookstore for ten hours and to email her academic advisor today.

#### Asking for an extension (student-professor)

*You are a student. Visiting a professor's office about a late essay. Register: formal. Speaker: Professor Hughes.*

**Scenario (audio):** Good morning. Please, have a seat. I understand you wanted to talk about the history essay that's due this Thursday. I should explain that I only give extensions for serious reasons, such as illness or a family emergency, and I usually ask for some kind of document, like a doctor's note. So, what seems to be the problem?

**Listen and Complete:**

- The history essay is due [this Thursday]. *(accepted: this Thursday; Thursday; on Thursday)*
- The professor only gives extensions for [serious reasons]. *(accepted: serious reasons; a serious reason; illness or emergency; good reasons)*
- Students usually need to show a document, such as [a doctor's note]. *(accepted: a doctor's note; doctor's note; a medical note; a note from a doctor)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ Thank you. I was in the hospital for three days last week, so I couldn't work on the essay.
    - ✘ Thank you. I've been very busy with my part-time job, so I haven't started the essay yet.
    - ✘ Thanks. I'd like to change the topic of my essay, if that's possible.
- **Professor Hughes:** I'm sorry to hear that. Do you have a note from the hospital?
    - ✔ Yes, I have a letter from the doctor — I can email you a copy today.
    - ✘ No, I didn't think I needed one, but my roommate can confirm that I was ill.
    - ✘ I can ask the hospital for one, but it might take a few weeks.
- **Professor Hughes:** That will be fine. How much extra time do you think you'll need?
    - ✔ I think one more week would be enough, if that's acceptable.
    - ✘ Could I have until the end of the semester, to be completely safe?
    - ✘ Just two more days would be enough, so maybe Saturday.
- **Professor Hughes:** One week is reasonable. I'll set the new deadline for next Thursday at five.
    - ✔ Thank you very much. I'll make sure it's submitted by then.
    - ✘ Thank you. Could you possibly make it Friday at five instead?
    - ✘ Great, so I can submit it any time next week.
- **Professor Hughes:** You're welcome. And if you need help with your argument, come to my office hours on Monday.
    - ✔ I will — I'd appreciate some feedback on my outline.
    - ✘ Thanks, but my friend is going to check my argument for me.
    - ✘ Monday is difficult; could you look at it by email this weekend instead?

**Summary key points:** who: a student and Professor Hughes; rule: extensions only for serious reasons, with a document; situation: the student was in the hospital for three days and will email the doctor's letter today; outcome: one-week extension to next Thursday at five; office hours on Monday for feedback

**Reference summary (65 words):** A student asks Professor Hughes for more time on a history essay due this Thursday. The professor explains that extensions are only given for serious reasons with a document. The student was in the hospital for three days and will email a doctor's letter today. The professor gives a one-week extension until next Thursday at five and suggests coming to Monday office hours for feedback.

#### Feedback on a draft (student-professor)

*You are a student. A meeting with a professor about a research paper draft. Register: formal. Speaker: Dr. Patel.*

**Scenario (audio):** Thanks for sending your draft. Overall, it's a promising start. Your research question is clear, and you've found some good sources. However, the second section is quite descriptive. It summarizes what other researchers say, but it doesn't really analyze or compare their ideas. I'd also like to see a stronger conclusion. Do you have any questions so far?

**Listen and Complete:**

- Dr. Patel thinks the research question is [clear]. *(accepted: clear; well defined; good)*
- The second section is too [descriptive]. *(accepted: descriptive; much description; summary-based)*
- Dr. Patel would also like to see a stronger [conclusion]. *(accepted: conclusion; ending; final section)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ Yes — could you explain how I can make the second section more analytical?
    - ✘ Yes — should I add more sources to the second section?
    - ✘ Yes — could you tell me which grade this draft would get?
- **Dr. Patel:** Of course. Try comparing the authors directly. Where do they agree, and where do they disagree?
    - ✔ I see. So I should organize it by ideas, not by author.
    - ✘ I see. So I should summarize each author in more detail.
    - ✘ I see. So I should remove the second section completely.
- **Dr. Patel:** Exactly. And for the conclusion, what do you think your main finding is?
    - ✔ I think my main finding is that cost matters more than location for small businesses.
    - ✘ My main finding is that the research question was clear.
    - ✘ I'm not sure yet, so I'll leave the conclusion until the last day.
- **Dr. Patel:** Good. Make that point clearly in the conclusion, and explain why it matters.
    - ✔ I'll do that. When would you like to see the revised version?
    - ✘ I'll do that, and I'll also start a new research question.
    - ✘ I'll do that, but I think the conclusion is already strong enough as it is.
- **Dr. Patel:** Send it to me by the end of next week, and I'll give you final comments.
    - ✔ Thank you, Dr. Patel. I'll send it by Friday.
    - ✘ Thank you. I'll send it in two weeks.
    - ✘ Thanks. Could you give me the final grade then, too?

**Summary key points:** who: a student and Dr. Patel; feedback: clear research question and good sources; second section too descriptive; conclusion weak; advice: compare authors by ideas, where they agree and disagree; state the main finding and why it matters; next: revised draft by the end of next week for final comments

**Reference summary (61 words):** Dr. Patel gives a student feedback on a research paper draft. The research question is clear and the sources are good, but the second section only describes other researchers' work and the conclusion is weak. Dr. Patel advises comparing the authors' ideas and stating the main finding clearly. The student will send a revised version by the end of next week.

#### A research assistant position (student-professor)

*You are a student. Asking a professor about a job in her research project. Register: formal. Speaker: Professor Garcia.*

**Scenario (audio):** Hello, come in. You saw my notice about the research assistant position, I assume? The project studies how people use public parks in the city. The assistant would spend about six hours a week collecting survey data in parks and entering it into a spreadsheet. It's paid, and it starts next month. What would you like to know?

**Listen and Complete:**

- The project studies how people use [public parks]. *(accepted: public parks; parks; city parks)*
- The assistant would work about [six hours] a week. *(accepted: six hours; 6 hours; six)*
- The job involves collecting survey data and [entering it into a spreadsheet]. *(accepted: entering it into a spreadsheet; typing data into a spreadsheet; data entry; using a spreadsheet)*

**Listen and Respond** (the right reply is first; the app shuffles):

- **You start:** (the learner opens the conversation)
    - ✔ Yes, I'm very interested. Could you tell me what skills you're looking for?
    - ✘ Yes, but I can only work weekends — is that a problem?
    - ✘ Hello. I wanted to apply for the teaching assistant job in your course.
- **Professor Garcia:** Mainly reliability and good communication, because you'll be speaking to the public. Have you done any surveys before?
    - ✔ Yes, I helped with a customer survey at my summer job last year.
    - ✘ No, but I'm very good at working alone without speaking to anyone.
    - ✘ Not yet, but I've taken a lot of photos of parks.
- **Professor Garcia:** That's useful experience. Are you comfortable working with spreadsheets?
    - ✔ Yes, I use them regularly in my statistics course.
    - ✘ Not really, but I'm very comfortable with presentations.
    - ✘ Yes, but I'd prefer to only collect data in the parks.
- **Professor Garcia:** Excellent. Could you send me your résumé and a short paragraph about why you're interested?
    - ✔ Certainly. I'll send them to you by email tomorrow morning.
    - ✘ Certainly — I'll bring them to the interview next month.
    - ✘ Could I just tell you about myself now instead?
- **Professor Garcia:** Good. I'll be interviewing candidates next Wednesday, so I'll let you know about a time.
    - ✔ Thank you, Professor Garcia. I look forward to hearing from you.
    - ✘ Thank you. I'll start working on Wednesday, then.
    - ✘ Great. Could you send me the survey questions now, too?

**Summary key points:** who: a student and Professor Garcia; job: paid research assistant, about six hours a week from next month; survey data in parks + spreadsheet entry; fit: the student has survey experience and uses spreadsheets; next: student emails résumé and a short paragraph tomorrow; interviews next Wednesday

**Reference summary (63 words):** A student asks Professor Garcia about a paid research assistant position on a project about how people use public parks. The job is about six hours a week, collecting survey data and entering it into a spreadsheet, starting next month. The student has survey and spreadsheet experience and will email a résumé and a short paragraph tomorrow. Interviews will take place next Wednesday.

# 6. Part E — Interactive Speaking (5 two-topic sets)

*Rule (guide): one set, two topics, 3–4 questions each (6–8), 35 seconds per answer, heard once, adaptive.*

## Interactive Speaking set 1 — Hometown and technology

**Hometown**

1. Tell me about the place where you grew up. What is it like?
2. What do you like most about it, and what would you change?
3. Harder: Do you think it is better to grow up in a big city or a small town? Why? · Easier (new): Would you like to live in a big city one day? Why or why not?
4. Harder: Imagine you could design the perfect neighborhood. What would it have? · Easier (new): What is your favorite place to spend time in your hometown?

**Technology**

1. How often do you use the internet, and what do you use it for?
2. Has technology made your daily life easier or more stressful? Give examples.
3. Harder: Some people think we spend too much time on our phones. What is your view? · Easier (new): How much time do you spend on your phone every day?
4. Harder: What is one piece of technology you think will change the world in the next ten years? · Easier (new): Which app do you use the most, and what do you use it for?

## Interactive Speaking set 2 — Food and health

**Food**

1. What kind of food do you enjoy eating?
2. Do you like cooking, or do you prefer eating out? Explain.
3. Harder: Some people say home-cooked food is always better than restaurant food. Do you agree? · Easier (new): What is a dish that your family often makes at home?
4. Harder: If you opened a small restaurant, what kind of food would you serve, and why? · Easier (new): What is your favorite restaurant, and what do you usually order there?

**Health**

1. What do you do to stay healthy?
2. Do you find it easy or difficult to keep healthy habits? Why?
3. Harder: Some people say governments should do more to encourage healthy living. Do you agree? · Easier (new): Do you like doing sports or exercise? Which ones?
4. Harder: If you could give one piece of health advice to everyone, what would it be? · Easier (new): What do you usually eat for breakfast?

## Interactive Speaking set 3 — Travel and education

**Travel**

1. Do you enjoy traveling? Tell me about a trip you have taken.
2. What did you enjoy most about that trip, and was there anything you disliked?
3. Harder: Some people say traveling is the best form of education. Do you agree? Why? · Easier (new): Do you prefer traveling alone or with other people? Why?
4. Harder: If you could travel anywhere next year with no limits, where would you go, and what would you do there? · Easier (new): Where would you like to go on your next vacation?

**Education**

1. Tell me about a subject you enjoyed studying at school.
2. What makes a teacher effective, in your opinion?
3. Harder: Do you think exams are a fair way to measure a student's ability? Why or why not? · Easier (new): Did you like taking exams at school? Why or why not?
4. Harder: If you could redesign the school system, what is the first thing you would change? · Easier (new): What subject would you like to learn more about now?

## Interactive Speaking set 4 — Work and the environment

**Work**

1. What kind of job would you like to have, or do you have now?
2. What matters more to you in a job: good pay or enjoyable work? Explain.
3. Harder: Some people believe working from home is the future. Do you agree? · Easier (new): Would you like to work from home? Why or why not?
4. Harder: Imagine you could start any business you wanted. What would it be, and why? · Easier (new): What job did you want to do when you were a child?

**Environment**

1. How concerned are you about environmental problems?
2. What is one environmental issue that affects your area, and how?
3. Harder: Who should be most responsible for protecting the environment — individuals, companies, or governments? Why? · Easier (new): What do you do at home to help the environment?
4. Harder: If you were in charge of environmental policy, what would be your first priority? · Easier (new): Do you recycle? What things do you recycle?

## Interactive Speaking set 5 — News and the future

**News & media**

1. How do you usually keep up with news and current events?
2. Do you think the way people get news has changed for the better? Explain.
3. Harder: Some argue that social media spreads more misinformation than truth. What is your view? · Easier (new): Do you believe everything you read on social media? Why or why not?
4. Harder: How would you teach young people to tell reliable information from unreliable information? · Easier (new): What kind of news stories do you find most interesting?

**The future**

1. How do you think daily life will be different in twenty years?
2. Which change do you think will have the biggest impact, and why?
3. Harder: Are you optimistic or pessimistic about the future? Explain your reasons. · Easier (new): Do you feel positive about the future? Why?
4. Harder: If you could solve one global problem in your lifetime, which would you choose, and how? · Easier (new): What is one thing you would like to do in the next five years?

# 7. Read, Then Speak — bullet points

- **Favourite weekend:** Describe your favourite way to spend a weekend. What do you do, and who do you spend it with? → *what you usually do · who you spend it with · why you enjoy it*
- **A change in your community:** Talk about a change you would like to see in your community. Why does it matter, and how could it happen? → *what the change is · why it matters · how it could happen*
- **Public transport policy:** Should governments encourage people to use public transport instead of cars? Give your opinion and reasons. → *your opinion · your main reasons · what governments would need to do*
- **An important decision:** Describe a decision you made that turned out to be important. What was it, and what did you learn? → *what the decision was · what happened afterward · what you learned*
- **Dependent on the internet:** Some say people today are too dependent on the internet. To what extent do you agree, and why? → *how much you agree · examples of dependence · what people could do about it*
- **Team or alone:** Do you think it is better to work in a team or alone? Explain your view with examples. → *your view · an example from your experience · when the other option is better*
- **A recent skill:** Describe a skill you have learned recently. How did you learn it, and how has it helped you? → *what the skill is · how you learned it · how it has helped you*
- **A useful technology:** Talk about a piece of technology you find useful in daily life. How has it changed how you do things? → *what the technology is · how you used to do things before · how it has changed your daily life*
- **Plan or be spontaneous:** Some people plan everything in advance; others like to be spontaneous. Which are you, and why? → *which type you are · an example · why you prefer it*
- **A person you admire:** Describe a person you admire. What qualities do they have, and how have they influenced you? → *who the person is · what qualities they have · how they have influenced you*
- **A meal you enjoy:** Describe a meal you enjoy cooking or eating. What is in it, and why do you like it? → *what the meal is · what is in it · why you like it*
- **A place to visit:** Talk about a place you would like to visit one day. Why do you want to go there? → *where the place is · why you want to go there · what you would do there*

# 8. Interactive Reading (15 new passages)

*Rule (guide): six questions on one passage, in this order: Complete the Sentences (3–10 blanks in the first half), Complete the Passage, Highlight the Answer × 2, Identify the Idea, Title the Passage; 7 or 8 minutes; at least one narrative and one expository text per test.*

## The missing cat (narrative, foundation, 143 words)

**First half (Complete the Sentences, correct word in bold):** When Mrs. Alvarez's gray cat did not come home one evening, she was not [**worried** / lucky / famous / ready] at first. Pepper often stayed out late in the [**summer** / kitchen / morning / office]. But after three days, she started to feel [**nervous** / tall / proud / bored]. She [**printed** / cooked / borrowed / painted] small posters with Pepper's photo and her phone number, and she put them on trees and lamp posts all along her [**street** / desk / car / roof].

**Complete the Passage (missing sentence):**

- ✔ The next morning, her phone rang before she had even finished breakfast.
- ✘ The next morning, she decided to buy a new cat from a pet shop.
- ✘ Pepper had always been afraid of other animals and loud noises.
- ✘ Her neighbors had never seen a cat in the street before.

**Second half:** A man who lived two streets away said that a gray cat had been sleeping in his garden shed. He had been leaving out food and water because the cat looked so tired. Mrs. Alvarez hurried over, and there was Pepper, curled up on an old blanket. Since then, she has made sure the shed door is never left open, and she has bought Pepper a collar with her phone number on it.

**Highlight 1:** Where had the cat been sleeping? → *in his garden shed*
**Highlight 2:** What did Mrs. Alvarez buy after she found Pepper? → *a collar with her phone number on it*

**Identify the Idea:**

- ✔ A woman who is worried about her missing cat finds it with the help of a kind neighbor.
- ✘ A woman puts up posters about her cat, but nobody ever calls her about them.
- ✘ A man who lives two streets away builds a warm shed for the stray animals in the town.
- ✘ Cats often stay out late.

**Title the Passage:**

- ✔ Pepper Comes Home
- ✘ Building a Garden Shed
- ✘ Why Cats Need Collars
- ✘ A Busy Street

## How bees make honey (expository, foundation, 138 words)

**First half (Complete the Sentences, correct word in bold):** Honey is one of the oldest foods that people [**eat** / build / wear / sell]. It is made by honeybees, which [**collect** / paint / throw / hide] a sweet liquid called nectar from flowers. A bee carries the nectar back to the hive in a special [**stomach** / basket / pocket / wing]. Inside the hive, other bees pass the nectar from one bee to [**another** / nothing / everywhere / before], and this slowly [**changes** / stops / cleans / breaks] it into honey.

**Complete the Passage (missing sentence):**

- ✔ The bees then store the honey in small wax cells and fan it with their wings.
- ✘ The bees then carry the finished honey out of the hive and hide it under the leaves of nearby flowers for the winter.
- ✘ Honey is usually more expensive than sugar in supermarkets.
- ✘ Some people are afraid of bees because they can sting.

**Second half:** The moving air dries the honey until it becomes thick. When it is ready, the bees close each cell with a thin layer of wax. A strong hive can produce more honey than the bees need, so beekeepers can take some without harming the colony. However, they must always leave enough for the bees to eat during the cold months, when there are no flowers.

**Highlight 1:** How do the bees close each cell? → *with a thin layer of wax*
**Highlight 2:** When do the bees need their own honey to eat? → *during the cold months, when there are no flowers*

**Identify the Idea:**

- ✔ Bees collect nectar from flowers, turn it into honey and store it carefully in the hive.
- ✘ Beekeepers must take all the honey from a hive before the cold months begin.
- ✘ Flowers produce honey in the summer, and bees carry it back to the hive in baskets.
- ✘ Bees are dangerous insects.

**Title the Passage:**

- ✔ From Flower to Honey
- ✘ The Dangers of Bee Stings
- ✘ A Winter Without Flowers
- ✘ How to Become a Beekeeper

## The wrong train (narrative, foundation, 133 words)

**First half (Complete the Sentences, correct word in bold):** Daniel had an important job interview in the city at ten o'clock. He [**arrived** / forgot / sold / lost] at the station early, bought a coffee and got on the train on platform four. He was so busy [**reading** / sleeping / cooking / singing] his notes that he did not [**notice** / open / answer / wash] anything around him. After twenty minutes, he looked out of the [**window** / door / bag / ticket] and saw fields and cows instead of tall [**buildings** / rivers / trees / horses].

**Complete the Passage (missing sentence):**

- ✔ He realized with horror that he was on the wrong train.
- ✘ He decided that he did not want the job after all.
- ✘ The coffee was too hot, so he left it on the seat.
- ✘ Cows are often kept on farms near big cities.

**Second half:** He got off at the next small station and called the company to explain. To his surprise, the manager laughed and said that she had once done exactly the same thing. She offered to move his interview to the afternoon. Daniel arrived at two o'clock, a little embarrassed but well prepared, and a week later he was offered the job.

**Highlight 1:** What did the manager say she had once done? → *exactly the same thing*
**Highlight 2:** What time did Daniel arrive for the interview? → *two o'clock*

**Identify the Idea:**

- ✔ A man takes the wrong train but still gets the job.
- ✘ A man misses his job interview because he falls asleep on a train full of other passengers.
- ✘ A manager explains to a new employee how to read train timetables correctly.
- ✘ Country trains are often late.

**Title the Passage:**

- ✔ A Lucky Mistake
- ✘ Farms Near the City
- ✘ The Best Coffee at the Station
- ✘ How to Write Interview Notes

## Why we yawn (expository, core, 142 words)

**First half (Complete the Sentences, correct word in bold):** Almost everyone yawns several times a day, yet scientists are still not completely [**sure** / tired / angry / famous] why we do it. One popular idea is that yawning helps to [**cool** / close / move / wash] the brain. When we take a deep breath and stretch our jaw, more blood [**flows** / falls / sleeps / waits] to the head, and cooler air enters the body. This may help the brain work more [**efficiently** / loudly / rarely / politely], especially when we are tired or bored.

**Complete the Passage (missing sentence):**

- ✔ Another interesting fact is that yawning seems to be contagious.
- ✘ Another interesting fact is that most people sleep for eight hours.
- ✘ Some animals, such as fish, cannot breathe outside water.
- ✘ Cold weather usually makes people feel more hungry.

**Second half:** If you see or even read about someone yawning, you are more likely to yawn yourself. Researchers have found that this effect is stronger between friends and family members than between strangers. Some believe it is connected to empathy, our ability to understand other people's feelings. Young children under about four rarely catch yawns from others, which supports this idea, because empathy develops as children grow.

**Highlight 1:** Between whom is the effect of catching yawns stronger? → *between friends and family members*
**Highlight 2:** What is empathy, according to the text? → *our ability to understand other people's feelings*

**Identify the Idea:**

- ✔ Scientists have several ideas about why people yawn and why yawning seems to spread from person to person.
- ✘ Yawning is always a sign that a person is bored, so it is rude to yawn in front of others.
- ✘ Children under four yawn more often than adults because their brains are still growing.
- ✘ Yawning cools the body.

**Title the Passage:**

- ✔ The Mystery of the Yawn
- ✘ How to Sleep Better
- ✘ Why Children Need Friends
- ✘ A Guide to Breathing Exercises

## The night of the storm (narrative, core, 151 words)

**First half (Complete the Sentences, correct word in bold):** The storm arrived earlier than the forecast had [**predicted** / remembered / ordered / allowed]. By seven o'clock, the wind was so strong that the old oak tree in front of the [**library** / ocean / sky / engine] was bending almost to the ground. Inside, about a dozen people who had come for a book [**discussion** / repair / holiday / accident] were sitting in a circle, trying to ignore the noise. Then, with a loud crack, the lights went out and the room was [**completely** / rarely / happily / slowly] dark.

**Complete the Passage (missing sentence):**

- ✔ For a moment, nobody moved or said a word.
- ✘ For a moment, everyone ran outside to look at the tree.
- ✘ The librarian had worked there for more than thirty years.
- ✘ Oak trees can live for several hundred years.

**Second half:** Then the librarian, Mrs. Okoye, calmly lit a few candles she kept in her desk drawer. Instead of ending the meeting, she suggested that everyone take turns reading aloud by candlelight. People who had hardly spoken before began to share their favorite passages. When the electricity came back two hours later, several of them were disappointed. The group still meets every month, but once a year, they hold their meeting by candlelight.

**Highlight 1:** Where did Mrs. Okoye keep the candles? → *in her desk drawer*
**Highlight 2:** How often does the group hold its meeting by candlelight? → *once a year*

**Identify the Idea:**

- ✔ A power cut turns a book group meeting into a tradition.
- ✘ A storm destroys the town library, and the book group has to find a new place to meet every month.
- ✘ A librarian decides to stop organizing book discussions after the lights go out during a storm.
- ✘ Candles are dangerous indoors.

**Title the Passage:**

- ✔ Reading by Candlelight
- ✘ How to Prepare for a Storm
- ✘ The Oldest Oak Tree
- ✘ Why Libraries Need Electricity

## Cities and heat (expository, core, 146 words)

**First half (Complete the Sentences, correct word in bold):** On a hot summer afternoon, the center of a large city can be several degrees warmer than the [**countryside** / ocean / future / kitchen] around it. Scientists call this the urban heat island [**effect** / ticket / holiday / recipe]. It happens mainly because roads, roofs and buildings [**absorb** / forget / invite / follow] heat from the sun during the day and release it slowly at night. In addition, cities have fewer trees and plants, which normally [**cool** / close / paint / count] the air by releasing water through their leaves.

**Complete the Passage (missing sentence):**

- ✔ Heat from cars, air conditioners and factories adds even more warmth.
- ✘ Many tourists prefer to visit large cities in the spring or fall, when the weather is milder and hotels are cheaper.
- ✘ Many cities are near rivers.
- ✘ The countryside is quieter.

**Second half:** This extra heat is more than just uncomfortable. During heat waves, it can be dangerous for older people and young children, and it increases the demand for electricity. Some cities are now fighting back by planting more trees, creating parks and painting roofs white so that they reflect sunlight instead of absorbing it. Small changes like these can lower local temperatures by a surprising amount.

**Highlight 1:** Who can be in danger during heat waves? → *older people and young children*
**Highlight 2:** Why do some cities paint roofs white? → *so that they reflect sunlight instead of absorbing it*

**Identify the Idea:**

- ✔ Cities are warmer than the countryside around them, but there are practical ways to reduce the extra heat.
- ✘ Cities should ban air conditioners during heat waves, because they use too much electricity.
- ✘ The countryside is more dangerous than cities in summer, because it has fewer hospitals.
- ✘ City trees cost too much.

**Title the Passage:**

- ✔ Why Cities Get So Hot
- ✘ The Best Time to Visit a City
- ✘ Life in the Countryside
- ✘ How Air Conditioners Work

## The first day as a teacher (narrative, core, 156 words)

**First half (Complete the Sentences, correct word in bold):** Lina had spent the whole summer preparing for her first day as a teacher. She had [**planned** / bought / missed / broken] every lesson in detail and practiced her introduction in front of the mirror. But when she walked into the classroom, thirty teenagers looked at her with [**bored** / famous / empty / careful] faces. Her voice was [**shaking** / singing / sleeping / growing] as she wrote her name on the board, and she suddenly [**forgot** / printed / repaired / ordered] the first activity she had planned.

**Complete the Passage (missing sentence):**

- ✔ Then a boy at the back raised his hand and asked if she liked football.
- ✘ Then the school bell rang loudly, and all thirty students picked up their bags and went home for the rest of the day.
- ✘ She had always wanted to become a doctor instead.
- ✘ The classroom had been painted during the summer.

**Second half:** It was not part of her plan, but Lina answered honestly: she had played on her university team. Suddenly, the class was interested. She used the topic to ask them about their own hobbies, and soon everyone was talking. By the end of the lesson, she had learned all their names. That evening, she wrote in her diary that the best moment of the day was the one she had not planned at all.

**Highlight 1:** Where had Lina played football? → *on her university team*
**Highlight 2:** What had Lina learned by the end of the lesson? → *all their names*

**Identify the Idea:**

- ✔ A nervous new teacher connects with her class through an unplanned conversation.
- ✘ A new teacher realizes during her first lesson that she would rather become a professional football player.
- ✘ Students at the school are not allowed to talk about sports or hobbies during their lessons.
- ✘ Students refuse to listen.

**Title the Passage:**

- ✔ The Lesson That Was Not Planned
- ✘ How to Write a Lesson Plan
- ✘ A University Football Team
- ✘ The Noisy Classroom

## Learning a language as an adult (expository, stretch, 150 words)

**First half (Complete the Sentences, correct word in bold):** It is often said that children learn languages more easily than adults. While this is [**partly** / rarely / loudly / newly] true, the full picture is more complicated. Young children usually [**acquire** / refuse / borrow / destroy] a native-like accent more easily, because their brains are especially sensitive to the sounds they hear. Adults, [**however** / therefore / meanwhile / otherwise], often make faster progress at the beginning. They can use [**strategies** / accidents / weather / furniture] such as taking notes, comparing grammar with their first language and setting clear goals.

**Complete the Passage (missing sentence):**

- ✔ Motivation also plays a major role in how successful adult learners become.
- ✘ Most children prefer playing outside with their friends to sitting in a classroom and studying grammar rules.
- ✘ Accents can make it difficult to understand people on the phone.
- ✘ Many schools now begin teaching foreign languages at an early age.

**Second half:** An adult who needs a language for work or to communicate with family members often studies more consistently than a child who is simply following a school timetable. Research also suggests that regular practice and real communication matter more than age alone. In other words, although it may be harder for adults to sound exactly like native speakers, they can still reach a very high level of fluency.

**Highlight 1:** What do young children acquire more easily, according to the text? → *a native-like accent*
**Highlight 2:** What matters more than age alone, according to research? → *regular practice and real communication*

**Identify the Idea:**

- ✔ Adults learn languages differently from children but can still become very fluent.
- ✘ Only young children can learn a second language successfully, because adults can never lose their accent.
- ✘ A good accent is the most important part of learning a language, more important than grammar or vocabulary.
- ✘ Adults should not study languages.

**Title the Passage:**

- ✔ Is It Ever Too Late to Learn a Language?
- ✘ Why Children Love School
- ✘ The Science of Accents
- ✘ A School Timetable for Adults

## The lighthouse keeper's last night (narrative, stretch, 162 words)

**First half (Complete the Sentences, correct word in bold):** For forty-two years, Tomas had climbed the hundred and twelve steps of the lighthouse every evening at sunset. Tonight would be the last time. The lighthouse had been fitted with an [**automatic** / ancient / empty / honest] light, and his job was no longer [**necessary** / expensive / dangerous / visible]. As he reached the top, he paused to look at the sea, which was [**unusually** / suddenly / angrily / loosely] calm. He thought about the storms he had watched from this window and the ships whose lights he had [**followed** / painted / ignored / borrowed] through the darkness.

**Complete the Passage (missing sentence):**

- ✔ Just as the sun disappeared, he noticed a small boat moving toward the harbor.
- ✘ Just as the sun disappeared, he made up his mind to buy the lighthouse himself and turn it into a small hotel for tourists.
- ✘ Lighthouses were first built thousands of years ago.
- ✘ The steps were made of stone and had been repaired many times.

**Second half:** Through his old binoculars, he saw that it was full of people from the village, carrying lanterns. They had come to thank him. One by one, they climbed the steps, crowding into the small room at the top, and for the first time in forty-two years, Tomas did not spend the night alone. Long after the automatic light had switched itself on, they were still telling stories about the sea.

**Highlight 1:** What were the people in the boat carrying? → *lanterns*
**Highlight 2:** Why had the villagers come? → *to thank him*

**Identify the Idea:**

- ✔ A retiring lighthouse keeper is surprised by villagers who come to thank him.
- ✘ A lighthouse keeper refuses to leave his job after the light is replaced by an automatic one.
- ✘ A storm destroys a small boat full of villagers as it tries to reach the harbor at night.
- ✘ Automatic lights are better.

**Title the Passage:**

- ✔ The Keeper's Last Sunset
- ✘ How Lighthouses Work
- ✘ A Dangerous Storm at Sea
- ✘ Selling the Old Lighthouse

## The value of boredom (expository, stretch, 155 words)

**First half (Complete the Sentences, correct word in bold):** In a world of smartphones and endless entertainment, boredom has become [**increasingly** / hardly / lately / barely] rare. Many people reach for their phones the moment they have nothing to do, whether they are waiting for a bus or standing in [**line** / deserts / forests / stadiums] for coffee. Yet psychologists suggest that boredom may be more [**valuable** / visible / portable / edible] than we think. When the mind is not focused on a task, it tends to [**wander** / shrink / freeze / vanish], making unexpected connections between ideas.

**Complete the Passage (missing sentence):**

- ✔ This is one reason why people often have their best ideas in the shower or on a long walk.
- ✘ This is one reason why smartphones have become so expensive in recent years, as companies add more and more entertainment to them.
- ✘ Most people check their email several times every hour.
- ✘ Coffee shops are often crowded early in the morning.

**Second half:** In one well-known experiment, participants who first completed a dull task, copying numbers from a phone book, later came up with more creative ideas than those who had not. This does not mean that we should try to be bored all the time. But allowing ourselves a few minutes of quiet, without reaching for a screen, may give the mind the space it needs to be creative.

**Highlight 1:** What dull task did the participants complete in the experiment? → *copying numbers from a phone book*
**Highlight 2:** Where do people often have their best ideas? → *in the shower or on a long walk*

**Identify the Idea:**

- ✔ Short periods of boredom, without a screen, may give the mind space to become more creative.
- ✘ People should always keep themselves busy, because boredom makes it harder to concentrate on important tasks.
- ✘ Using a smartphone while waiting in line makes people more creative than sitting quietly.
- ✘ Experiments are often dull.

**Title the Passage:**

- ✔ Why Boredom Can Be Good for You
- ✘ How to Use Your Phone Less
- ✘ The History of the Phone Book
- ✘ Long Walks for Better Health

## Lost at the market (narrative, foundation, 145 words)

**First half (Complete the Sentences, correct word in bold):** Every Saturday, Maya and her father went to the big market in the town [**square** / garden / river / cloud]. It was always busy and noisy, with people selling fruit, clothes and [**toys** / weather / rain / music]. One Saturday, Maya stopped to look at a small wooden horse. When she [**turned** / jumped / cooked / wrote] around, her father was gone. She looked left and right, but she could only see [**strangers** / windows / buses / letters]. She felt her heart beating very [**fast** / green / cold / soft].

**Complete the Passage (missing sentence):**

- ✔ Then she remembered what her father had always told her to do if she got lost.
- ✘ Then she bought the wooden horse and went home alone.
- ✘ The market had been in the town square for more than a hundred years.
- ✘ Her father liked to buy fresh bread every Saturday.

**Second half:** She walked to the fruit stall where they always bought apples and told the woman there that she had lost her dad. The woman gave her an apple and asked her to wait. Five minutes later, her father appeared, looking very worried. He hugged her and said she had done exactly the right thing. Before they left, he bought her the little wooden horse.

**Highlight 1:** What did the woman at the fruit stall give Maya? → *an apple*
**Highlight 2:** What did her father buy her before they left? → *the little wooden horse*

**Identify the Idea:**

- ✔ A girl gets lost at a market but finds her father by doing the right thing.
- ✘ A girl decides to sell her old toys at the market so that she can buy a wooden horse.
- ✘ A father forgets his daughter at the market and only notices when he gets home.
- ✘ Markets are dangerous for children.

**Title the Passage:**

- ✔ Maya Knows What to Do
- ✘ How to Make a Wooden Horse
- ✘ The Best Apples in Town
- ✘ A Quiet Saturday

## Why leaves change color (expository, foundation, 144 words)

**First half (Complete the Sentences, correct word in bold):** In many parts of the world, the leaves on trees turn yellow, orange and red in the fall. This beautiful change happens because of the shorter [**days** / meals / roads / names] and cooler temperatures. During spring and summer, leaves are green because they [**contain** / lose / sell / forget] a substance called chlorophyll. Chlorophyll helps the tree use [**sunlight** / music / stones / money] to make food. When there is less light in the fall, the tree [**stops** / starts / paints / counts] making chlorophyll.

**Complete the Passage (missing sentence):**

- ✔ As the green color fades, other colors that were hidden in the leaf begin to show.
- ✘ As the green color fades, the tree uses all its remaining energy to grow taller and wider very quickly before the winter.
- ✘ Many people enjoy walking in the forest in the fall.
- ✘ Some trees, such as pines, stay green all year.

**Second half:** Yellow and orange colors were in the leaf all summer, but the strong green covered them. Red colors are different: some trees make them in the fall, especially when the days are sunny and the nights are cool. Finally, the leaves dry out and fall to the ground. The tree rests during the winter and grows new green leaves in the spring.

**Highlight 1:** What covered the yellow and orange colors in the summer? → *the strong green*
**Highlight 2:** When does the tree grow new green leaves? → *in the spring*

**Identify the Idea:**

- ✔ Leaves change color in the fall because trees stop making chlorophyll.
- ✘ Trees die every winter, and new trees grow from their seeds when the weather becomes warm again.
- ✘ Red leaves are more beautiful than yellow ones, so people prefer trees that turn red.
- ✘ Pine trees lose their needles.

**Title the Passage:**

- ✔ The Colors of Fall
- ✘ Planting a Tree in Spring
- ✘ Why Pine Trees Stay Green
- ✘ A Walk in the Forest

## The problem with plastic recycling (expository, core, 140 words)

**First half (Complete the Sentences, correct word in bold):** Many people [**assume** / forget / refuse / promise] that when they put plastic in the recycling bin, it will automatically become something new. In reality, only a small [**proportion** / distance / surface / journey] of plastic waste is actually recycled. One reason is that there are many different types of plastic, and most of them cannot be [**mixed** / eaten / painted / borrowed] together. Food that is left on containers can also [**spoil** / improve / follow / invite] a whole load of recyclable material.

**Complete the Passage (missing sentence):**

- ✔ In addition, recycling some plastics costs more than making new plastic from oil.
- ✘ In addition, plastic bags are still often used for carrying shopping home, even though many shops now charge for them.
- ✘ Glass bottles are heavier than plastic ones.
- ✘ Many countries now have special days for collecting old furniture.

**Second half:** When prices for oil are low, companies have little reason to buy recycled material. As a result, much of the plastic collected for recycling ends up being burned or buried. Experts argue that recycling alone cannot solve the problem. Instead, they recommend producing less plastic in the first place, for example by using refillable containers and designing products that are easier to recycle.

**Highlight 1:** What happens to much of the plastic collected for recycling? → *ends up being burned or buried*
**Highlight 2:** What do experts recommend instead of relying on recycling alone? → *producing less plastic in the first place*

**Identify the Idea:**

- ✔ Recycling plastic is harder than many people think, so we need to use less of it.
- ✘ All types of plastic can be recycled easily, as long as people remember to wash the containers first.
- ✘ Making new plastic from oil is always more expensive than recycling old plastic.
- ✘ Glass is better than plastic.

**Title the Passage:**

- ✔ Why Recycling Is Not Enough
- ✘ How Oil Is Produced
- ✘ A Guide to Glass Bottles
- ✘ The History of Shopping Bags

## An unexpected discovery (narrative, stretch, 150 words)

**First half (Complete the Sentences, correct word in bold):** Dr. Ruth Mensah had been studying the same patch of rainforest for six years, and she was beginning to wonder whether her [**research** / kitchen / holiday / journey] would ever produce anything remarkable. Her days followed a [**predictable** / delicious / portable / fragile] routine: she checked her cameras at dawn, recorded the temperature and [**cataloged** / borrowed / swallowed / painted] the insects caught in her traps. Most of her findings confirmed what other scientists already [**suspected** / refused / repaired / ignored].

**Complete the Passage (missing sentence):**

- ✔ One wet morning, however, a camera captured something she could not identify.
- ✘ One wet morning, however, she decided to give up science and move to the city.
- ✘ Rainforests receive a great deal of rain throughout the year.
- ✘ Insects are the largest group of animals on the planet.

**Second half:** The blurry image showed a small, striped animal climbing a tree at night. At first, she assumed it was a known species, but after comparing the photo with hundreds of records, she realized it did not match any of them. It took another two years and the help of several colleagues to confirm that it was a new species of tree-climbing rat. When colleagues asked how she had found it, she joked that it had found her.

**Highlight 1:** What did the image show? → *a small, striped animal climbing a tree at night*
**Highlight 2:** How long did it take to confirm the new species? → *another two years*

**Identify the Idea:**

- ✔ After years of routine work, a scientist discovers a new species by chance.
- ✘ A scientist becomes frustrated with her routine and decides to leave the rainforest for a job in the city.
- ✘ Cameras have replaced traps as the most important tool for scientists who study insects.
- ✘ Rainforest rats are dangerous.

**Title the Passage:**

- ✔ The Animal in the Photograph
- ✘ Six Years of Rain
- ✘ How to Set an Insect Trap
- ✘ A Scientist Leaves the Forest

## Why maps are never perfect (expository, stretch, 154 words)

**First half (Complete the Sentences, correct word in bold):** Every flat map of the world contains some [**distortion** / decoration / direction / description], because it is impossible to show the curved surface of the Earth on a flat page without changing it in some way. Mapmakers must therefore decide which features are most [**important** / fortunate / temporary / silent] to preserve: the shapes of countries, their relative sizes or the distances between places. The familiar Mercator map, [**designed** / destroyed / ignored / borrowed] in the sixteenth century for sailors, keeps directions accurate, which made it extremely useful for [**navigation** / cooking / farming / painting].

**Complete the Passage (missing sentence):**

- ✔ However, it greatly exaggerates the size of areas far from the equator.
- ✘ However, sailors in the sixteenth century rarely traveled far from home.
- ✘ Most modern maps are printed in color.
- ✘ Many people enjoy collecting old maps as a hobby.

**Second half:** On a Mercator map, Greenland appears roughly as large as Africa, even though Africa is about fourteen times bigger. Other projections show sizes more fairly but distort shapes or directions instead. None of these maps is wrong; each is simply designed for a particular purpose. Understanding this helps us read maps more critically and remember that every map reflects choices made by the people who created it.

**Highlight 1:** For whom was the Mercator map designed? → *for sailors*
**Highlight 2:** How much bigger is Africa than Greenland? → *about fourteen times bigger*

**Identify the Idea:**

- ✔ All flat maps distort the Earth, and each is designed for a purpose.
- ✘ The Mercator map is the only accurate map of the world, which is why sailors still use it today.
- ✘ Greenland is much larger than Africa, although most modern maps show the two at similar sizes.
- ✘ Old maps are more accurate.

**Title the Passage:**

- ✔ The Choices Behind Every Map
- ✘ How Sailors Find Their Way
- ✘ The Largest Island on Earth
- ✘ Collecting Old Maps

# 9. Part G — Checks run by script (28 Nov 2026)

- The repo's own pack parser (almi-det `src/lib/factory/pack.ts`) read `AlmiDET_Pack2.md`: 84 items, 168 answers, every word count equal to its table, 0 problems. A wrong count injected on purpose turned it RED; restored → GREEN.
- `check_all.py` on `DET_RR419_content.json`: every Read and Complete rule, the Fill in the Blanks second-half rule, 3 Listen and Complete sentences per live conversation, 5 turns × 3 options per new conversation, 2 topics per speaking set, 3–10 blanks and exactly-once highlight answers per reading passage, at least 5 narrative and 5 expository passages: 0 problems. Three faults injected on purpose turned it RED; restored → GREEN.
- Spelling check over every new line: no unknown words except names, item ids and the 85-level answers' planned mistakes.
- Answer-length bias: in the new multiple-choice items, the right answer is the longest option in 11 of 35 Listen and Respond turns and in 11 of 45 reading choices.


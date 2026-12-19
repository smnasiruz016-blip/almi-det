/**
 * RR-476 · Interactive Listening, Listen and Complete, for the 30 new conversations.
 *
 * The pack gave dictation gaps inside the script. The 2026 task asks about the IDEA: three sentences about the situation, each with a
 * missing part, marked leniently (tasks/interactive-listening.ts matchIdea: spelling is forgiven, up to two extra words are allowed).
 * So each sentence below says the situation in other words, and `accept` lists the ideas that complete it truthfully.
 *
 * Row: id -> [title, setting, youAre, [before, after, accept][3]]
 */
export type Sentence = [before: string, after: string, accept: string[]];
export type ILText = [title: string, setting: string, youAre: string, sentences: [Sentence, Sentence, Sentence]];

export const IL_TEXT: Record<string, ILText> = {
  "IL-01": ["A missed field trip", "A professor's office", "a second-year environmental science student", [
    ["You are visiting Professor Hayes during her ", ".", ["office hours", "office hour", "visiting hours", "consultation hours"]],
    ["Last week you were not able to go on the ", ".", ["field trip", "river trip", "trip to the river", "trip", "class trip", "visit to the river"]],
    ["You would like to know how to ", ".", ["make up the assignment", "do the assignment", "complete the assignment", "make up the work", "catch up on the assignment", "make up the missed assignment", "finish the assignment"]],
  ]],
  "IL-02": ["Dividing up a presentation", "The university library", "an economics student", [
    ["You and Chloe are preparing a presentation about ", ".", ["renewable energy", "green energy", "clean energy"]],
    ["You have to give the presentation on ", ".", ["Monday morning", "Monday"]],
    ["You are meeting today in order to ", ".", ["divide the work", "divide the remaining work", "share the work", "split the work", "divide the rest of the work", "share the remaining work", "split up the tasks"]],
  ]],
  "IL-03": ["No heating in the room", "A phone call to the housing office", "a student in a residence hall", [
    ["The problem in your room is that the ", " is broken.", ["heating", "heater", "heating system", "heat", "radiator"]],
    ["The problem started ", " ago.", ["three days", "3 days"]],
    ["You want the housing office to tell you when the heating will be ", ".", ["repaired", "fixed", "working again", "working", "mended"]],
  ]],
  "IL-04": ["A letter of recommendation", "Dr. Moreno's office", "a final-year student", [
    ["After this year, you hope to study ", ".", ["public health", "for a master's in public health", "a master's program in public health", "for a master's degree", "for a master's", "a master's"]],
    ["For your application, you need a ", ".", ["letter of recommendation", "recommendation letter", "recommendation", "reference letter", "reference"]],
    ["Dr. Moreno knows you because last year Dr. Moreno supervised your ", ".", ["research project", "research", "project"]],
  ]],
  "IL-05": ["Keeping the kitchen clean", "A shared apartment", "Daniel's roommate", [
    ["The problem in the apartment is that the kitchen is too ", ".", ["messy", "dirty", "untidy", "unclean"]],
    ["You would like the two of you to agree on a ", ".", ["cleaning schedule", "cleaning plan", "schedule for cleaning", "schedule", "cleaning rota", "plan for cleaning"]],
    ["You plan to speak to Daniel in the ", ".", ["evening", "evenings"]],
  ]],
  "IL-06": ["A disappointing essay grade", "Professor Lindqvist's office", "a student in an introductory psychology course", [
    ["On your first essay, your grade was ", " than you expected.", ["lower", "worse", "poorer"]],
    ["The essay was for a course in ", ".", ["psychology", "introductory psychology"]],
    ["You have come to see the professor so that you can understand the ", ".", ["feedback", "comments", "professor's feedback", "professor's comments"]],
  ]],
  "IL-07": ["Opening a student account", "A bank", "an international student", [
    ["You have come to the bank because you want to ", ".", ["open a student account", "open an account", "open a bank account", "get a student account", "get a bank account", "start a student account"]],
    ["You are new here: you have just arrived in a ", ".", ["new country", "different country", "foreign country"]],
    ["As well as your passport, you have with you a ", ".", ["letter from the university", "letter from your university", "university enrollment letter", "enrollment letter", "university letter", "letter of enrollment", "letter"]],
  ]],
  "IL-08": ["The missing teammate", "A phone call to a teammate", "the captain of a volleyball team", [
    ["You are worried because Marcus did not come to the last two ", ".", ["training sessions", "practices", "trainings", "practice sessions", "training", "sessions"]],
    ["On the team, you are the ", ".", ["captain", "team captain", "leader"]],
    ["You need to know if Marcus can play on ", ".", ["Saturday", "this Saturday", "Saturday's match", "the weekend"]],
  ]],
  "IL-09": ["An unusual paper topic", "Professor Adeyemi's office", "a student in a history seminar", [
    ["The topic you have chosen is not on the list of ", ".", ["approved topics", "topics", "accepted topics", "allowed topics"]],
    ["You therefore need the professor to give you ", ".", ["permission", "approval", "permission to use it"]],
    ["You also want to talk about ", " you could use.", ["possible sources", "sources", "source materials", "some sources", "books and articles"]],
  ]],
  "IL-10": ["Strange lab results", "A chemistry laboratory", "Aisha's lab partner", [
    ["The results of your experiment are not what you ", ".", ["expected", "predicted", "thought they would be", "were expecting", "hoped for"]],
    ["You and Aisha are trying to work out what ", ".", ["went wrong", "may have gone wrong", "might have gone wrong", "could have gone wrong", "has gone wrong", "the mistake was"]],
    ["After this discussion, the two of you have to write a ", ".", ["lab report", "report", "laboratory report"]],
  ]],
  "IL-11": ["A first cover letter", "The university careers center", "a third-year business student", [
    ["For this summer, you are looking for ", ".", ["an internship", "internship", "a summer internship", "internships"]],
    ["You need help because you have never written a ", " before.", ["cover letter", "covering letter", "job application letter"]],
    ["You have gone for advice to the ", ".", ["careers center", "career center", "career centre", "careers centre", "university careers center", "careers office"]],
  ]],
  "IL-12": ["Notes for a missed lecture", "A phone call after class", "Sofia's classmate", [
    ["Sofia missed the lecture because she had to ", ".", ["see a doctor", "see the doctor", "go to the doctor", "go to a doctor's appointment", "visit the doctor", "visit a doctor", "go to the doctor's"]],
    ["The lecture that she missed was about ", ".", ["statistics", "stats"]],
    ["Besides the lecture itself, she wants to know about any ", ".", ["homework", "assignments", "homework to do", "assignment"]],
  ]],
  "IL-13": ["Thinking about a new major", "An academic adviser's office", "a first-year student", [
    ["At the moment, you are studying ", ".", ["biology"]],
    ["The subject that you would like to study instead is ", ".", ["computer science", "computing", "computer sciences"]],
    ["You are worried that the change could affect when you ", ".", ["graduate", "will graduate", "can graduate", "finish your degree", "finish"]],
  ]],
  "IL-14": ["A book that is checked out", "The university library", "a student writing an essay", [
    ["You cannot take the book today because it is ", ".", ["checked out", "already checked out", "borrowed", "already borrowed", "on loan", "out", "with another reader"]],
    ["You need the book to write ", ".", ["an essay", "your essay", "my essay", "essay"]],
    ["One thing the librarian might do is reserve the book; another is find ", ".", ["another copy", "a different copy", "a second copy", "other copy", "copy somewhere else"]],
  ]],
  "IL-15": ["Joining the photography club", "The photography club room", "a new member of the club", [
    ["Hannah is in charge of the club: she is its ", ".", ["president", "club president", "leader", "head"]],
    ["This semester, the members will travel together on a ", ".", ["weekend trip", "trip", "weekend away", "trip at the weekend"]],
    ["When the semester ends, the club will hold ", ".", ["an exhibition", "exhibition", "a photography exhibition", "a photo exhibition", "an exhibit", "a show"]],
  ]],
  "IL-16": ["A clash with the midterm", "Professor Walsh's office", "an economics student", [
    ["You have been invited to attend an international ", ".", ["conference"]],
    ["The difficulty is that on that day you also have ", ".", ["a midterm exam", "the midterm exam", "a midterm", "the midterm", "an exam", "midterm exam", "an economics exam"]],
    ["You want to ask the professor if you can take the exam on ", ".", ["a different date", "a different day", "another day", "another date", "a later date", "a new date"]],
  ]],
  "IL-17": ["Three deadlines in one week", "The cafeteria", "Liam's friend", [
    ["Liam is worried because next week he has three ", ".", ["deadlines", "assignments", "assignments due", "deadlines to meet", "papers due"]],
    ["So far, the amount of work that he has done is ", ".", ["nothing", "none", "zero", "nothing at all", "none of it"]],
    ["You are going to help him ", ".", ["make a plan", "plan his work", "to make a plan", "plan", "organize his work", "plan his week", "make a schedule"]],
  ]],
  "IL-18": ["An appointment at the health center", "A phone call to the campus health center", "a student with a cough", [
    ["You are calling because you have been ill with ", ".", ["a bad cough", "a cough", "cough", "coughing", "bad cough"]],
    ["You have had this problem for more than ", ".", ["a week", "one week", "week", "seven days"]],
    ["The best time for you to see a doctor is ", ".", ["in the afternoon", "the afternoon", "afternoon", "afternoons", "after lunch"]],
  ]],
  "IL-19": ["Applying to be a teaching assistant", "Dr. Okonkwo's office", "a graduate student", [
    ["The job you want is as ", ".", ["a teaching assistant", "teaching assistant", "a TA", "an assistant teacher"]],
    ["The course is about ", ".", ["statistics", "introductory statistics", "stats"]],
    ["In this meeting, Dr. Okonkwo will ask about your ", ".", ["experience", "past experience", "work experience", "teaching experience", "background"]],
  ]],
  "IL-20": ["A group member who does not help", "After a group meeting", "a student in a marketing group", [
    ["There are ", " people in your project group.", ["four", "4"]],
    ["The problem is that one member of the group has done ", ".", ["nothing", "nothing so far", "no work", "no work so far", "nothing yet", "nothing at all"]],
    ["You and Ethan need to decide how to ", ".", ["handle the situation", "deal with it", "deal with the situation", "handle it", "solve the problem", "fix the problem", "deal with the problem", "solve this"]],
  ]],
  "IL-21": ["A semester abroad", "The study abroad office", "a student", [
    ["Next year, you would like to study ", ".", ["abroad", "in another country", "abroad for a semester", "a semester abroad", "overseas", "in a different country"]],
    ["You want to find out which ", " you could go to.", ["partner universities", "universities", "partner university", "university", "schools"]],
    ["As well as the costs, you need to know the ", ".", ["application deadline", "deadline", "deadline to apply", "deadline for applications", "last date to apply"]],
  ]],
  "IL-22": ["Too few survey answers", "Professor Delgado's office", "a sociology student", [
    ["You are collecting data for your ", ".", ["senior thesis", "thesis", "sociology thesis", "thesis in sociology"]],
    ["The number of people who answered your survey is only ", ".", ["forty", "40", "forty people"]],
    ["You want your supervisor to tell you if that number is ", ".", ["enough", "sufficient", "big enough", "large enough", "high enough", "acceptable"]],
  ]],
  "IL-23": ["Practicing English together", "After class", "Grace's classmate", [
    ["Both of you would like to get better at ", ".", ["spoken English", "speaking English", "speaking", "English", "English speaking"]],
    ["You want to do this soon because you have an important ", ".", ["presentation", "presentation coming", "presentation soon"]],
    ["You and Grace are looking for ways to ", ".", ["practice together", "practise together", "practice", "practice speaking", "practice English", "practice speaking together", "practice English together"]],
  ]],
  "IL-24": ["No Wi-Fi before a quiz", "The campus IT help desk", "a student", [
    ["Your laptop has a problem: it will not connect to the ", ".", ["Wi-Fi", "wifi", "wi fi", "internet", "university Wi-Fi", "university wifi", "network", "university network"]],
    ["The problem is urgent because you have an online ", ".", ["quiz", "test", "quiz in two hours", "quiz soon"]],
    ["You need the laptop to work within ", ".", ["two hours", "2 hours", "the next two hours"]],
  ]],
  "IL-25": ["Sending a story to a magazine", "Professor Tanaka's office", "a creative writing student", [
    ["Professor Tanaka thinks that you should send one of your ", " to a magazine.", ["short stories", "stories", "short story", "story"]],
    ["The magazine belongs to the ", ".", ["university", "school", "college"]],
    ["You have come because you are not sure how to ", ".", ["prepare the submission", "prepare your submission", "prepare the story", "prepare it", "submit it", "submit the story", "submit a story", "prepare"]],
  ]],
  "IL-26": ["A dog in the house", "The living room of a rented house", "Noah's housemate", [
    ["Noah would like the two of you to have a ", ".", ["dog", "pet", "pet dog"]],
    ["You cannot be sure it is allowed, because the rental agreement does not say anything about ", ".", ["pets", "animals", "dogs", "keeping pets", "having pets", "pets in the house"]],
    ["Besides the extra responsibility, you are worried about the ", ".", ["noise", "barking", "noise it makes"]],
  ]],
  "IL-27": ["A mistake in the lab", "A biology laboratory", "a research assistant", [
    ["Yesterday, by accident, you ", " some samples.", ["contaminated", "spoiled", "ruined", "damaged", "destroyed"]],
    ["Dr. Singh is the person who ", ".", ["supervises you", "is your supervisor", "supervises the lab", "is your boss", "supervises your work", "runs the lab"]],
    ["You have come to ", ".", ["explain what happened", "explain", "explain the mistake", "explain your mistake", "tell the truth about it", "report what happened", "explain the problem"]],
  ]],
  "IL-28": ["Asking for a quieter room", "The accommodation office", "a student in shared housing", [
    ["You are unhappy with your room because it is so ", ".", ["noisy", "loud"]],
    ["The reason is that the room is beside the ", ".", ["kitchen", "shared kitchen"]],
    ["You have come to ask if you can ", ".", ["move", "move to another room", "change rooms", "move to a different room", "change your room", "get another room", "move rooms", "switch rooms", "have another room"]],
  ]],
  "IL-29": ["Choosing a research topic", "After an environmental studies class", "Oliver's classmate", [
    ["You and Oliver are going to write a ", " together.", ["research paper", "paper", "joint paper", "joint research paper"]],
    ["A good topic for you should not be too ", ".", ["broad", "general", "wide", "big", "vague", "large"]],
    ["It must also be a topic for which you are able to ", ".", ["find data", "get data", "find enough data", "find information", "find some data"]],
  ]],
  "IL-30": ["After the prototype failed", "Professor Ibrahim's office", "an engineering design student", [
    ["When your team tested the prototype, it ", ".", ["failed", "did not work", "didn't work", "broke", "stopped working", "failed the test"]],
    ["The final demonstration will take place in ", ".", ["one week", "a week", "a week's time", "7 days", "seven days"]],
    ["From Professor Ibrahim, you are hoping to get some ", ".", ["advice", "help", "guidance", "suggestions", "advice on what to do"]],
  ]],
};

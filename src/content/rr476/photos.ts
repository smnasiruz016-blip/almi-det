/**
 * RR-476 · photos for Write / Speak About the Photo. The pack describes pictures for an illustrator; AlmiDET shows real photos, hosted by
 * Unsplash like the live items. Each photo here was opened and looked at, and its alt text and three model answers describe THAT photo.
 */
export type Photo = { task: "write" | "speak"; n: number; title: string; imageUrl: string; alt: string; models: [band95: string, band125: string, band150: string] };

const u = (id: string) => `https://images.unsplash.com/photo-${id}?w=1000&q=80&auto=format&fit=crop`;

export const PHOTOS: Photo[] = [
  {
    task: "write", n: 1, title: "The orchestra", imageUrl: u("1551696785-927d4ac2d35b"),
    alt: "An orchestra seen from above: musicians in black suits playing string instruments in front of music stands.",
    models: [
      "There are many musicians in this photo. They are wearing black clothes. They are sitting on red chairs and playing violins. There is a book of music in front of them.",
      "This photo shows an orchestra from above. The musicians are dressed in black and are sitting in rows on dark red chairs. Most of them are playing the violin, and they are reading the notes from the music stands in front of them. It is probably a formal concert.",
      "Photographed from above, an orchestra fills a wooden stage with neat rows of musicians in black. The string players hold their bows at almost the same angle, which suggests they are in the middle of a passage, while open scores on the stands share the music between them. The formal clothes and the concentration give the impression of a serious performance rather than a rehearsal.",
    ],
  },
  {
    task: "write", n: 2, title: "The microscope", imageUrl: u("1562789233-495f52b583dd"),
    alt: "A woman in a white lab coat and blue gloves looking into a microscope beside a rack of small tubes.",
    models: [
      "A woman is working in a laboratory. She is looking into a microscope. She has a white coat and blue gloves. There are small tubes with red tops on the table.",
      "A woman with long dark hair is looking carefully into a microscope in a laboratory. She is wearing a white coat and blue gloves to keep her work clean. In front of her there is a tray of small tubes with red caps, so she may be testing some samples.",
      "In a laboratory, a woman in a white coat leans over a microscope, steadying the eyepieces with both gloved hands. The row of red-capped tubes beside her suggests that she is working through a series of samples one by one. Her hair is tied back and her attention is fixed entirely on what she sees, so the task clearly demands patience and precision.",
    ],
  },
  {
    task: "write", n: 3, title: "Two ladders", imageUrl: u("1519963759188-0e9264cd7992"),
    alt: "Two wooden ladders of different heights standing against an old, stained wall, with green plants on each side.",
    models: [
      "There are two wooden ladders in front of a wall. One ladder is tall and the other is shorter. The wall is old and dirty. There are green plants on both sides.",
      "Two wooden ladders are standing in front of an old wall. The one on the right is taller than the other. The wall has dark stains and some marks, so it probably needs to be painted. There are large green plants on both sides, and nobody is in the picture.",
      "Two simple wooden ladders, one noticeably taller than the other, stand against a weathered wall covered in dark stains. Leafy green plants on either side soften the scene and frame it almost like a painting. No one is present, yet the ladders hint that work is about to start, or has been left unfinished, perhaps by someone planning to repaint the wall.",
    ],
  },
  {
    task: "write", n: 4, title: "Planting a seedling", imageUrl: u("1590682680695-43b964a3ae17"),
    alt: "Two hands covered in soil pressing the dark earth around a tiny green seedling.",
    models: [
      "I can see two hands and some soil. The hands are dirty. There is a very small green plant between them. The person is planting it in the ground.",
      "This photo shows two hands pressing dark soil around a very small plant. The hands are covered in dirt, so the person has probably been working in the garden for some time. The little plant is bright green and looks weak, but it may grow into something much bigger.",
      "In this close-up, a pair of soil-covered hands gently firms the earth around a seedling so small that it is almost lost between them. The contrast between the strong, dirty hands and the fragile green leaves is striking. It suggests care and patience, as the gardener will have to wait months before the plant gives anything in return.",
    ],
  },
  {
    task: "write", n: 5, title: "At the potter's wheel", imageUrl: u("1607556672054-054f3e90363f"),
    alt: "Clay-covered hands using a small yellow sponge to smooth a white pot on a spinning potter's wheel.",
    models: [
      "A person is making a pot. The pot is white and round. The hands are covered with clay. The person is holding a small yellow sponge.",
      "Someone is making a small white pot on a potter's wheel. We can only see the hands, which are covered in wet clay. The person is touching the edge of the pot with a yellow sponge, probably to make it smooth while the wheel is turning.",
      "This close-up captures a potter shaping a small white bowl on a spinning wheel. Only the hands are visible, coated in drying clay, as they press a yellow sponge lightly against the rim to smooth it. The circular marks on the wheel show how fast it is turning, and the steady grip suggests that the maker has done this many times before.",
    ],
  },
  {
    task: "write", n: 6, title: "Working the field", imageUrl: u("1717702576954-c07131c54169"),
    alt: "A single tractor crossing a huge brown field with long straight lines, under an evening sky.",
    models: [
      "There is a big brown field in this photo. A tractor is working in the field. I can see long lines in the ground. The sky has some clouds.",
      "This photo shows a very large field from above. A single tractor is moving across it and leaving long, straight lines in the brown soil. There are green fields and some trees in the background. The light is soft, so it is probably early morning or evening.",
      "Seen from above, a lone tractor crawls across an enormous field, and the perfectly straight lines in the soil stretch from the foreground almost to the horizon. The machine looks tiny against the land it is working. A strip of green beyond the field and the low golden light suggest that the farmer is trying to finish before the sun goes down.",
    ],
  },
  {
    task: "write", n: 7, title: "Watching the planes", imageUrl: u("1726669251120-46ff8c7ce9a3"),
    alt: "Dark outlines of people standing along a large window in an airport building, looking out at a pale sky.",
    models: [
      "Some people are standing near a big window. The room is dark. The sky outside is light. I think they are at an airport and they are looking at planes.",
      "This photo shows a group of people standing in front of very large windows, probably at an airport. The room is dark, so we can only see their shapes against the light sky. Some of them are standing in pairs, and they may be waiting for a plane to arrive.",
      "A handful of people stand along an enormous window in what appears to be an airport viewing area, reduced to dark outlines by the pale sky behind them. Some lean toward each other as if talking, while one stands alone at the far right. The empty, unlit floor in front makes the scene feel quiet, as though everyone were waiting for the same arrival.",
    ],
  },
  {
    task: "write", n: 8, title: "Fresh bread", imageUrl: u("1608198093002-ad4e005484ec"),
    alt: "A basket full of many kinds of bread and rolls, with dry ears of wheat beside it.",
    models: [
      "There is a lot of bread in this picture. The bread is in a basket. There are big loaves and small rolls. They are brown and look fresh.",
      "This photo shows a basket full of different kinds of bread. There are long loaves, round loaves and small rolls, and some of them are covered with seeds. Next to the basket there is some dry wheat, which reminds us what bread is made from. It might be an advertisement for a bakery.",
      "A basket overflows with bread of every shape: long loaves with a cracked crust, round ones scored in a grid, and small rolls scattered with seeds. Ears of wheat at the side link the finished food to the field it came from. Everything is arranged so carefully, in such warm light, that the picture was almost certainly taken to advertise a bakery.",
    ],
  },
  {
    task: "write", n: 9, title: "Walking in the rain", imageUrl: u("1519692933481-e162a57d6721"),
    alt: "A person seen from behind under a black umbrella on a wet city street in the evening, with blurred car and traffic lights.",
    models: [
      "It is raining in a city. A person is walking with a black umbrella. I can see a car and many lights. The street is wet.",
      "This photo shows a rainy evening in a city. A person in dark clothes is standing under a black umbrella with their back to us. The road is wet, and it reflects the red and orange lights of the cars. It looks cold, so the person probably wants to get home.",
      "On a rain-soaked city street, a figure in dark clothes is seen from behind, sheltering under a black umbrella. The background is deliberately blurred, so the traffic lights and the back of a passing car dissolve into red and orange reflections on the road. Although the street must be busy, the person seems strangely alone, perhaps waiting for a chance to cross.",
    ],
  },
  {
    task: "write", n: 10, title: "Alone on the river", imageUrl: u("1480480565647-1c4385c7c0bf"),
    alt: "A person with long hair seen from behind, paddling an orange kayak on a calm river between dark trees.",
    models: [
      "A person is in a small orange boat on a river. The person has long hair and is using a paddle. There are many green trees. The water is calm.",
      "This photo shows a person paddling an orange kayak along a quiet river. We can see only their back and their long hair. There are thick green trees on both sides, and the sunlight is shining on the water. It looks like a peaceful way to spend a morning.",
      "A lone kayaker glides down a still river, seen from behind with sunlight catching their long hair. Dense trees close in on either side, leaving most of the scene in deep shadow, while patches of light glitter on the surface. The paddle is held level, as if the person has paused for a moment simply to enjoy the silence.",
    ],
  },
  {
    task: "speak", n: 1, title: "A new home", imageUrl: u("1758523671285-9ff3f4e0ff38"),
    alt: "A smiling man holding up a key and a large box, beside a woman carrying a white crate of plants in a bright room.",
    models: [
      "In this picture, I can see a man and a woman. They are in a white room. The man has a big box and he is showing a key. The woman is holding some green plants. There is another box behind her. They are smiling, so I think they are very happy. Maybe they have a new house and today they are moving in. Moving is hard work because there are many boxes. I moved to a new apartment two years ago and I was tired but happy too.",
      "This picture shows a man and a woman who are probably moving into a new home. The man is carrying a large cardboard box under one arm, and with his other hand he is holding up a key. The woman next to him is carrying a white wooden box full of green plants. They are looking at each other and laughing, so they seem really excited. Behind them there is a white door and another open box. The room looks almost empty, which makes me think they have just arrived. Moving can be stressful, because you have to pack everything and then find a place for it again. However, getting the key to your own home is a special moment. I think they will remember this day for a long time.",
      "This photo captures what looks like the very first moments in a new home. A man is balancing a large cardboard box with one arm while triumphantly holding up a key, and the woman beside him is laughing as she carries a white crate filled with leafy plants. They are looking at each other rather than at the camera, which makes the moment feel genuine, although the bright, tidy room suggests that the picture may have been staged for an advertisement. Behind them stands another box, still open, and the space is otherwise bare, so I assume that most of the unpacking lies ahead. What I find interesting is what each of them has chosen to carry: the plants, in particular, suggest that they want the place to feel alive from the first day. Moving is often described as one of the most stressful events in life, and yet this picture reminds us why people put themselves through it.",
    ],
  },
  {
    task: "speak", n: 2, title: "On the mountain path", imageUrl: u("1761839271800-f44070ff0eb9"),
    alt: "Two men walking on a stony mountain path, each carrying a small child on his shoulders, with forest behind them.",
    models: [
      "I can see two men in this picture. They are walking on a path in the mountains. Each man has a child on his shoulders. It is a sunny day and the sky is blue. The men are wearing shorts and T-shirts. Behind them there are many green trees. I think they are fathers and they are on a trip with their children. The children are small, so they cannot walk a long way. It looks like a nice day, but the men are probably tired.",
      "In this picture, two men are walking along a path in the mountains, and each of them is carrying a small child on his shoulders. They are dressed for warm weather in shorts and T-shirts, and one of them is wearing a cap. The path is dry and stony, and behind them there is a steep hill covered with green trees. The sky is clear, so it must be a hot day. I think the men could be friends or brothers who have taken their children on a hike. Carrying a child uphill is hard work, but the children have the best view of all. In my opinion, walking together in nature is a great way to spend time with family, because nobody is looking at a phone. I would love to visit a place like this.",
      "This photograph shows two men coming up a stony mountain path, each with a young child sitting on his shoulders. Judging by their shorts, light shirts and the strong shadows on the ground, it is a hot summer day. The hillside behind them is covered with dense green forest, and in the distance you can just make out a wide, flat valley, which tells us how high they have already climbed. I assume they are fathers, perhaps friends who hike together, and that the children's legs gave up somewhere along the way. What strikes me is the contrast between the two experiences: for the adults this must be exhausting, while for the children it is probably an adventure with the best view in the group. I think trips like this matter more than expensive holidays, because what children remember is usually the time somebody gave them rather than the money that was spent.",
    ],
  },
  {
    task: "speak", n: 3, title: "The rice field", imageUrl: u("1574943320219-553eb213f72d"),
    alt: "A man driving a muddy tractor through a flooded field while another person leads two brown cows along the edge, with palm trees behind.",
    models: [
      "This picture shows a farm. There is a man on a tractor. The tractor is in the water and it is very dirty. Near the tractor there is another person with two brown cows. The person is wearing a yellow shirt. I can see green plants and tall palm trees. The weather is sunny and hot. I think they are working in a rice field. The work looks difficult because there is a lot of mud. Farmers are very important because they give us food.",
      "This picture was taken on a farm, probably in a hot country, because there are palm trees in the background. A man is driving a tractor through a field that is covered with water and mud. Next to him, another person in a yellow shirt is walking along a narrow path with two brown cows. The plants around them are bright green, so I think this is a place where rice is grown. It is interesting to see the machine and the animals together. In the past, farmers used animals for this work, but now a tractor can do it much faster. Still, both people seem to be working hard under the strong sun. The picture makes me think about where our food comes from, because we often buy it in a shop and forget the people who produce it.",
      "This image shows two generations of farming side by side. On the right, a man is driving a mud-splashed tractor through a flooded field, churning up the soil, while on the left another person in a yellow shirt leads two brown cattle along a narrow grassy bank. The standing water, the brilliant green plants and the line of palm trees suggest a rice-growing region somewhere warm, and the field is presumably being prepared for planting. What makes the picture memorable is the contrast between the two methods. Not so long ago the animals would have pulled the plough themselves; now they seem almost like spectators as the machine does their job. At the same time, it would be wrong to say that technology has made this work easy, since the driver is sitting in full sun and surrounded by mud. Pictures like this remind me how much labor lies behind something as ordinary as a bowl of rice.",
    ],
  },
  {
    task: "speak", n: 4, title: "Ideas on the whiteboard", imageUrl: u("1532622785990-d2c36a76f5a6"),
    alt: "The hands of two people holding markers in front of a whiteboard covered with notes, lines and boxes.",
    models: [
      "In this picture, I can see a whiteboard. There are many words and lines on it. I can see two hands. One hand has a purple pen and the other hand has a green pen. The people are writing on the board. I cannot see their faces. I think they are at work and they are planning something together. Maybe they are making a website. It is good to work in a team because two people have more ideas than one person.",
      "This picture shows two people working at a whiteboard. We can only see their hands. The person on the right is drawing a purple line, and the person on the left is holding a green marker. The board is full of notes, numbers and boxes, and one of the boxes has a triangle in it like the button for playing a video. That is why I think they are designing a website or an app. There are also some pieces of paper on the board. It seems to be an active discussion, because both of them are ready to write. I like this way of working. When you draw your ideas, other people can understand them quickly and improve them. On the other hand, a board like this can look confusing to someone who was not at the meeting.",
      "This photograph gives us a close look at a planning session, although we never see the faces of the people involved. One hand, on the right, is drawing a long purple line across a whiteboard, while another, on the left, waits with a green marker, as if its owner were about to add or correct something. The board is crowded with lists, boxes and wavy lines standing in for text, and one box contains a play symbol, so my guess is that they are sketching the layout of a web page that includes a video. What I like about the picture is that nothing on the board is finished or beautiful. It shows an early stage of work, when ideas are cheap and easy to change. In my experience this is the most valuable part of any project, because a mistake on a whiteboard can be wiped away in a second, whereas the same mistake discovered later might cost weeks.",
    ],
  },
  {
    task: "speak", n: 5, title: "The food truck", imageUrl: u("1644150667853-d2ddead92129"),
    alt: "Two cooks in white jackets working in a brightly lit food truck in the evening while customers wait at the counter.",
    models: [
      "This is a picture of a food truck. It is evening and the lights are on. Two people are working in the truck. They are wearing white jackets. They are making food. Some customers are waiting in front of the truck. There are bottles on the counter. I think the food smells good. People like food trucks because the food is fast and it is not expensive. I sometimes eat at a food truck with my friends on the weekend.",
      "This picture shows a food truck in the evening. Inside, there are two cooks in white jackets, and they are both looking down at the food they are preparing. The warm lamps above them make the truck look very inviting. On the other side of the counter, a few customers are waiting, and one of them is reaching toward the food. There are several bottles and containers on the counter, probably with sauces. I think this could be at a street festival or a night market. Food trucks have become popular in many cities, because you can watch your meal being made and try something new without paying restaurant prices. The only problem is that you often have to stand in line and eat outside, which is not so nice when it rains.",
      "This photograph was taken in the evening at a food truck whose warm lamps stand out against the dark trees behind it. Two cooks in white jackets are working shoulder to shoulder, both concentrating on the food in front of them, while customers gather on the other side of the narrow counter and one stretches out an arm, either to pay or to collect an order. Bottles and containers crowd the surface, which shows how little room there is to work in. I get the impression that this is a busy moment, yet neither cook looks flustered, so they must be used to the pressure. Part of the appeal of places like this, I think, is that nothing is hidden: you see exactly who is preparing your meal and how. A restaurant may be more comfortable, but it rarely offers that kind of contact, and for many people the atmosphere is as important as the food itself.",
    ],
  },
  {
    task: "speak", n: 6, title: "The street performer", imageUrl: u("1571158874937-beaf4f24a7cc"),
    alt: "A man balancing on one hand inside a large metal ring in a sunny square while a crowd watches and takes photos.",
    models: [
      "In this picture, a man is doing a show in the street. He is inside a big metal ring. He is standing on one hand and his legs are in the air. Many people are watching him. Some people are taking photos with their phones. It is a sunny day and there are trees behind the people. The man is very strong. I think he practices every day. I like street shows because they are free and everyone can watch them.",
      "This picture shows a street performer in a sunny square. He is balancing on one hand inside a large metal ring, and his legs are stretched out to the side. The ring seems to be turning, so this must be extremely difficult. Around him there is a big crowd. Most people are standing quietly and watching, and some of them are filming him with their phones. In front, we can see the back of a child's head. There are trees behind the crowd, so it may be in a park or near one. I think the man has trained for many years, perhaps in a circus. I enjoy performances like this, because they bring strangers together for a few minutes. If I were there, I would definitely give him some money at the end.",
      "This photo freezes a spectacular moment in an outdoor performance. A man is supporting his whole weight on one hand inside a large metal ring, his legs stretched out sideways, and the curved shadow beneath him suggests that the ring is rolling rather than standing still. Behind him a long line of spectators has formed. Some have their phones raised, others simply watch with folded arms, and in the foreground the back of a child's head reminds us that we are part of the audience too. The trees and the bright light point to a public square in summer. What impresses me is how much trust in his own body this must require, because the slightest mistake on that hard ground would hurt. I also think street performers deserve more respect than they usually get. In a theater people have already paid, whereas here the artist has to earn every minute of attention from people who are free to walk away.",
    ],
  },
  {
    task: "speak", n: 7, title: "The exercise class", imageUrl: u("1787647089849-d082bb425a4a"),
    alt: "Five people standing barefoot on pink mats in a bright room with a colorful wall, leaning their heads back and stretching their arms behind them.",
    models: [
      "I can see five people in this picture. They are in a big, bright room. They are standing on pink mats and they do not have shoes. They are looking up and their arms are behind them. I think this is a yoga class. The wall has many colors, for example yellow, orange and gray. There is a window on the left. The people look calm. Exercise is good for the body, and it is easier when you do it with other people.",
      "This picture shows five people taking an exercise class, which is probably yoga. They are standing barefoot on pink mats, and all of them are stretching in the same way, with their arms behind them and their faces turned up toward the ceiling. The room is bright, with a light wooden floor and a large window. The wall behind them is painted with colorful shapes in yellow, orange and gray, which makes the place feel modern and cheerful. Four of them look like women, and there is one man with a beard. I cannot see a teacher, so perhaps the teacher is standing on the left, outside the picture. I think classes like this are popular because many people sit at a desk all day. Stretching for even half an hour can help them relax and feel better.",
      "This image shows a small exercise class, most likely yoga, taking place in a bright studio. Five people stand barefoot on pink mats, all facing the same way, with their arms drawn back and their faces lifted toward the ceiling, as if they were opening their chests to breathe in. Because they are moving together, I imagine that an instructor is standing just outside the frame. The setting is as striking as the people: the far wall is painted with large geometric shapes in mustard, orange and gray, and daylight falls across a pale wooden floor. The whole scene feels calm but energetic. Personally, I find it much easier to exercise in a group like this than alone at home, where there is always an excuse to stop after five minutes. It is also worth noting that nobody here is competing, and for people who disliked sports at school, that can make all the difference.",
    ],
  },
  {
    task: "speak", n: 8, title: "The fishing boat", imageUrl: u("1634675041632-2435d922ece3"),
    alt: "A small blue fishing boat on calm water with one person on board and many dark seabirds flying around it.",
    models: [
      "In this picture, there is a blue boat on the sea. It is a small fishing boat. There is a person on the boat. Many birds are flying around it. The water is blue and calm. I can see some green hills and gray clouds. I think the person caught some fish and the birds are hungry. They want to eat the fish. The picture is beautiful because of the color of the water. I would like to go on a boat like this one day.",
      "This picture shows a small fishing boat on calm, blue-green water. The boat is painted blue, and it has a little cabin and a tall mast. There is one person on board, sitting near some white boxes, which may be full of fish. A lot of large dark birds are flying around the boat, and I think they are hoping for something to eat. In the background there are green hills and a cloudy sky, so it might rain later. The person is probably coming back after a long morning at sea. Fishing looks peaceful in a photo, but in reality it is a hard job, because you have to start very early and you never know how much you will catch. I think the birds make this picture special, because they bring movement to a quiet scene.",
      "This photograph shows a small wooden fishing boat, painted in fading shades of blue, resting on clear turquoise water. A single person is sitting on deck beside some white containers, apparently sorting the day's catch, and that would explain the crowd of large dark seabirds circling overhead with their wings spread wide. Behind the boat, green hills disappear under heavy clouds, so the weather may be about to change. What I enjoy about the picture is the relationship it suggests. The birds have clearly learned what a returning boat means, and the person on board seems so used to their company that they do not even look up. At first glance the scene could be a holiday postcard, but I suspect the reality is less romantic: early starts, unpredictable weather and an income that depends entirely on luck. In that sense, the photo shows both the beauty of this way of life and how fragile it is.",
    ],
  },
  {
    task: "speak", n: 9, title: "At the dentist", imageUrl: u("1777331903190-341a3dd0441b"),
    alt: "A man in light medical clothes and gloves talking to a smiling woman who is sitting in a dentist's chair in a bright, modern room.",
    models: [
      "This picture shows a dentist and a patient. The dentist is a man. He is wearing white trousers and gloves. He has a small tool in his hand. The patient is a woman. She is sitting in a big chair and she is smiling. The room is very clean and bright. There is a computer behind them. I think the woman is not afraid. Many people do not like going to the dentist, but it is important to go every year.",
      "In this picture, a dentist is talking to a patient in a modern clinic. He is sitting on a small chair next to her, and he is holding a tool in his gloved hand. The patient is sitting up in the big dental chair with her hands together, and she is smiling at him. I think they are talking before the treatment starts, because she is not lying down yet. The room is bright and very tidy. On the desk behind them there is a screen, which seems to show an X-ray, and a white flower. Many people are nervous when they visit the dentist, so a friendly conversation can really help. This dentist seems to have time for his patient. In my opinion, being kind is just as important for a doctor as being good at the job.",
      "This picture shows a relaxed conversation in what looks like an expensive dental clinic. A bearded dentist in pale medical clothes is sitting level with his patient, a small instrument in one gloved hand, while she sits upright in the treatment chair with her legs crossed and smiles back at him. Since she is not lying down, I imagine he is explaining what he is going to do, or perhaps giving her good news about the X-ray that seems to be displayed on the screen behind them. Everything in the room is spotless and cream-colored, and there is even an orchid on the counter, as if the owners wanted visitors to forget where they are. To be honest, the scene is so perfect that it was probably made for a brochure. Even so, it makes a fair point: for anxious patients, the few minutes a dentist spends talking may matter more than any of the equipment.",
    ],
  },
  {
    task: "speak", n: 10, title: "The kitchen window", imageUrl: u("1733491762566-701553a88e7d"),
    alt: "A smiling woman in a bright patterned headscarf and a turquoise apron at a kitchen serving window, with another person behind her.",
    models: [
      "In this picture, I can see a woman in a kitchen. She has a colorful scarf on her head and a blue apron. She is smiling. There is another person behind her. In front of her there is a big white bottle for tea or coffee. The wall on the right is blue. I think this is a small restaurant and she sells food and drinks. She looks very friendly. I like small restaurants because the people are kind and the food is like home.",
      "This picture shows a woman standing at the window of a small kitchen. She is wearing a bright scarf on her head and a turquoise apron, and she has a big, warm smile. Behind her, in the shadow, there is another person in a white T-shirt who is probably helping her. On the counter in front of her there is a large flask, which may contain coffee or tea, and a small cup. The wall and the counter are painted the same blue-green color as her apron, so the whole picture looks very cheerful. I think this is a small café or a food stall, perhaps run by a family. Places like this are often better than big restaurants, because the owner knows the customers and cooks with love. I would be happy to stop there for a cup of coffee.",
      "This photo introduces us to a woman at the serving window of a small kitchen, and she immediately dominates the scene. She is wearing a vividly patterned headscarf and a turquoise apron, and she is laughing openly at whoever is on the other side of the counter. The apron happens to match the painted wall beside her, which ties the picture together beautifully. Half hidden in the shadow behind her stands another person in a pale T-shirt, who could be a relative or a colleague. A large insulated flask and a cup on the counter suggest that she sells coffee or tea, and the simple kitchen, with a frying pan on the shelf, makes me think the menu is short and homemade. What the photographer has really captured, though, is hospitality. Customers may come for the first time because they are hungry, but I suspect that many of them return because of the way she greets them.",
    ],
  },
];

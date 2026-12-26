/*
 * Word packs.
 *
 * Each entry is "Secret word:Hint". The group sees the word, the imposter sees
 * the hint. A good hint says plainly what kind of thing the word is ("Pizza" is
 * "Italian food"). It must be true of the word, and also fit a few other words.
 *
 * To add a pack, copy a block, give it a new id and list your words.
 */
(function (root) {
  'use strict';

  const RAW = [
    ['food', 'Food and drink', `
      Pizza:Italian food|Burger:Fast food|Sushi:Japanese food|Ice cream:Frozen dessert|Popcorn:Crunchy snack|Pancake:Sweet breakfast|Noodles:Asian food|Chocolate:Sweet treat
      Coffee:Morning drink|Watermelon:Summer fruit|Garlic:Cooking ingredient|Honey:Sweet spread|Cheese:Made from milk|Soup:Served in a bowl|Sandwich:Quick lunch|Doughnut:Bakery treat
      Lemon:Sour fruit|Avocado:Green fruit|Biryani:Rice dish|Dumplings:Stuffed food|Curry:Spicy dish|Fried egg:Breakfast food|Milkshake:Cold drink|Banana:Everyday fruit
      Pineapple:Tropical fruit|Taco:Mexican food|Birthday cake:Party food|Chilli:Spicy ingredient|Toast:Breakfast food|Coconut:Tropical fruit|Spaghetti:Italian food|Tea:Hot drink
      Mango:Sweet fruit|Onion:Chopped vegetable|Waffle:Sweet breakfast|Bubble tea:Sweet drink|Pickle:Sour snack|Croissant:French food`],
    ['animals', 'Animals', `
      Penguin:Bird|Elephant:Huge animal|Giraffe:African animal|Shark:Dangerous sea animal|Butterfly:Flying insect|Snake:Reptile|Kangaroo:Australian animal|Owl:Night animal
      Peacock:Colourful bird|Octopus:Sea creature|Sloth:Lives in trees|Panda:Black and white animal|Parrot:Colourful bird|Crocodile:Dangerous reptile|Camel:Animal people ride|Hedgehog:Small garden animal
      Bat:Night animal|Chameleon:Lizard|Dolphin:Clever sea animal|Frog:Pond animal|Spider:Creepy-crawly|Cow:Farm animal|Goat:Farm animal|Rooster:Farm bird
      Tortoise:Slow animal|Monkey:Jungle animal|Bee:Flying insect|Wolf:Wild hunter|Whale:Giant sea animal|Hamster:Small pet|Squirrel:Park animal|Flamingo:Long-legged bird
      Lion:Big cat|Mosquito:Annoying insect|Cat:House pet|Yak:Mountain animal|Rabbit:Furry pet|Crab:Beach creature`],
    ['home', 'Around the house', `
      Toothbrush:Bathroom item|Fridge:Kitchen appliance|Mirror:Hangs on a wall|Sofa:Living room furniture|Pillow:Bedroom item|Umbrella:Rainy day item|Alarm clock:Bedside item|Candle:Gives light
      Vacuum cleaner:Noisy appliance|Remote control:Living room gadget|Washing machine:Large appliance|Scissors:Sharp tool|Kettle:Kitchen appliance|Blanket:Keeps you warm|Ladder:DIY equipment|Key:Fits in a pocket
      Broom:Cleaning tool|Curtain:Home furnishing|Doormat:Near the front door|Microwave:Kitchen appliance|Ironing board:Laundry item|Shower:Bathroom fixture|Toilet roll:Bathroom item|Lamp:Gives light
      Bin:Kitchen item|Hammer:Toolbox item|Sponge:Washing-up item|Bookshelf:Wooden furniture|Wardrobe:Bedroom furniture|Clock:Hangs on a wall|Frying pan:Cooking tool|Hairdryer:Beauty gadget
      Charger:Phone accessory|Balcony:Part of a home|Doorbell:Near the front door|Soap:Bathroom item|Suitcase:Travel item|Light bulb:Electrical item`],
    ['places', 'Places', `
      Airport:Travel place|Beach:Holiday spot|Hospital:Medical place|Library:Quiet building|Cinema:Entertainment venue|Gym:Exercise place|Zoo:Family day out|Museum:Tourist attraction
      School:Place with children|Supermarket:Shopping place|Dentist:Medical place|Cemetery:Quiet outdoor place|Casino:Adults-only venue|Farm:Countryside place|Prison:Secure building|Swimming pool:Exercise place
      Hotel:Holiday stay|Petrol station:Roadside stop|Temple:Religious place|Wedding hall:Celebration venue|Bus stop:Public transport|Hair salon:Beauty place|Bakery:Food shop|Fire station:Emergency building
      Theme park:Family day out|Space station:Place for scientists|Lighthouse:Seaside building|Castle:Historic building|Bank:Place with queues|Playground:Place with children|Restaurant:Place to eat|Campsite:Outdoor stay
      Stadium:Huge venue|Courtroom:Government building|Barber:Grooming place|Night market:Outdoor shopping|Haunted house:Scary place|Lift:Inside tall buildings`],
    ['jobs', 'Jobs', `
      Teacher:Works with children|Pilot:Travel job|Chef:Food job|Doctor:Medical job|Firefighter:Emergency job|Farmer:Outdoor job|Detective:Crime job|Magician:Stage performer
      Astronaut:Childhood dream job|Lifeguard:Safety job|Judge:Law job|Plumber:Home repairs|Photographer:Creative job|Hairdresser:Beauty job|Taxi driver:Driving job|Clown:Circus performer
      Librarian:Quiet job|Surgeon:Medical job|Spy:Action film job|Postman:Delivery job|Baker:Food job|Butcher:Food shop job|Gardener:Outdoor job|Waiter:Restaurant job
      Referee:Sports job|Babysitter:Works with children|Mechanic:Repair job|Stand-up comedian:Stage performer|Tailor:Clothing job|Dentist:Medical job|Influencer:Online job|Security guard:Uniform job
      Weather presenter:TV job|Mountain guide:Outdoor job|Fisherman:Outdoor job|Politician:Public figure|Tattoo artist:Creative job|Scientist:Job needing a degree`],
    ['sport', 'Sport and games', `
      Football:Team ball game|Cricket:Bat and ball game|Basketball:Team ball game|Tennis:Racket sport|Boxing:Fighting sport|Swimming:Water sport|Chess:Board game|Golf:Outdoor ball game
      Bowling:Indoor ball game|Marathon:Endurance sport|Skateboarding:Street sport|Surfing:Water sport|Karate:Martial art|Yoga:Gentle exercise|Volleyball:Team ball game|Darts:Pub game
      Hide and seek:Children’s game|Tug of war:Team contest|Skiing:Winter sport|Ice skating:Winter sport|Archery:Target sport|Table tennis:Indoor racket sport|Badminton:Racket sport|Hopscotch:Playground game
      Musical chairs:Party game|Monopoly:Board game|Jigsaw:Quiet indoor hobby|Ludo:Board game|Carrom:Tabletop game|Poker:Card game|Arm wrestling:Strength contest|Rock climbing:Adventure sport
      Formula One:Motorsport|Hula hoop:Playground toy|Skipping rope:Fitness equipment|Kabaddi:Contact sport|Sumo:Fighting sport|Snooker:Table game`],
    ['world', 'Around the world', `
      Eiffel Tower:European landmark|Great Wall of China:Ancient landmark|Pyramids:Ancient landmark|Mount Everest:Natural wonder|Taj Mahal:Asian landmark|Big Ben:European landmark|Statue of Liberty:American landmark|Colosseum:Ancient landmark
      Japan:Asian country|Brazil:South American country|Egypt:Hot country|Australia:English-speaking country|Iceland:Cold country|Italy:European country|India:Asian country|Canada:Cold country
      Paris:European capital|New York:American city|London:European capital|Dubai:Hot city|Venice:Romantic city|Tokyo:Asian capital|Rome:European capital|Las Vegas:American city
      Sahara:Hot place|Amazon rainforest:Wild place|Antarctica:Freezing place|Niagara Falls:Natural wonder|Hawaii:Tropical holiday|Switzerland:European country|Mexico:Hot country|Nepal:Asian country
      Leaning Tower of Pisa:European landmark|Stonehenge:Ancient landmark|Bermuda Triangle:Mysterious place|North Pole:Freezing place|Himalayas:Natural wonder|Hollywood:Famous American place`],
    ['actions', 'Things people do', `
      Snoring:Annoying night habit|Sneezing:Happens when you’re ill|Dancing:Party activity|Whispering:Quiet behaviour|Texting:Phone activity|Crying:Emotional reaction|Procrastinating:Bad work habit|Yawning:Involuntary reaction
      Taking a selfie:Phone activity|Singing in the shower:Private habit|Oversleeping:Morning problem|Tiptoeing:Way of walking|Haggling:Market behaviour|Daydreaming:Not paying attention|Tripping over:Embarrassing accident|Gossiping:Social habit
      Parallel parking:Driving skill|Queuing:Boring activity|Packing:Holiday preparation|Apologising:Hard thing to say|Winking:Face movement|Sunbathing:Beach activity|Babysitting:Evening job|Hitchhiking:Way to travel
      Meditating:Relaxing activity|Clapping:Audience reaction|Ghosting:Dating behaviour|Juggling:Circus skill|Sleepwalking:Strange night habit|Eavesdropping:Sneaky behaviour|Tickling:Playful behaviour|Proposing:Romantic moment
      Window shopping:Free day out|Stargazing:Night-time hobby|Moving house:Stressful life event|Blushing:Embarrassed reaction|Burping:Rude habit|Hiccuping:Involuntary reaction`],
    ['screen', 'Films, shows and music', `
      Superhero film:Action film|Horror film:Film genre|Cartoon:Children’s TV|Titanic:Sad film|Jurassic Park:Adventure film|Karaoke:Night out|Zombie film:Scary film|Romantic comedy:Date night film
      Talent show:TV contest|Cooking show:TV contest|Reality show:TV programme|News:Daily TV|Musical:Theatre show|Guitar:String instrument|Drums:Loud instrument|Violin:String instrument
      Piano:Large instrument|Concert:Live music|Festival:Summer event|DJ:Party job|Film trailer:Part of a cinema trip|Sequel:Type of film|Subtitles:Video setting|Plot twist:Part of a story
      Spoiler:Annoys film fans|Red carpet:Celebrity event|Awards show:Celebrity event|Stunt double:Film set job|Boy band:Pop music|Soundtrack:Part of a film|Documentary:Type of programme|Western:Old film genre
      Spy film:Action film|Opera:Theatre show|Rap battle:Live contest|Ballet:Classical dance|Anime:Animated show|Cliffhanger:Part of a story`],
    ['party', 'Parties and celebrations', `
      Wedding:Family celebration|Birthday:Yearly celebration|New Year's Eve:Late-night celebration|Halloween:Autumn celebration|Christmas:Winter holiday|Fireworks:Night-time display|Balloon:Party decoration|Piñata:Children’s party game
      Surprise party:Type of celebration|Speech:Wedding tradition|Confetti:Party decoration|Best man:Wedding role|Photo booth:Party entertainment|Dance floor:Party area|Party hat:Party accessory|Hangover:Morning regret
      Gift wrap:Birthday supplies|Baby shower:Family celebration|Graduation:Proud family day|Barbecue:Outdoor meal|Sleepover:Children’s party|House party:Weekend party|Fancy dress:Party clothing|Truth or dare:Party game
      Valentine's Day:Romantic occasion|Holi:Hindu festival|Diwali:Hindu festival|Eid:Religious festival|Easter:Spring holiday|Bouquet:Romantic gift|Raising a toast:Wedding tradition|Engagement ring:Romantic gift
      Goodie bag:Party gift|Limbo:Party game|Reunion:Social gathering|First date:Romantic occasion|Playlist:Party music|Party crasher:Social problem`],
    ['nature', 'Nature and weather', `
      Rainbow:Seen in the sky|Volcano:Natural danger|Thunder:Stormy weather|Snow:Cold weather|Tornado:Extreme weather|Waterfall:Nature attraction|Moon:Seen in the sky|Desert:Hot place
      Earthquake:Natural disaster|Cactus:House plant|Mushroom:Forest floor|Sunset:Evening view|Fog:Bad driving weather|Avalanche:Mountain danger|Quicksand:Natural danger|Coral reef:Under the sea
      Cave:Underground place|Island:Holiday place|Iceberg:Cold sea danger|Sunflower:Garden flower|Rose:Garden flower|River:Natural feature|Lightning:Stormy weather|Tsunami:Natural disaster
      Autumn:Time of year|Bamboo:Asian plant|Monsoon:Wet weather|Glacier:Icy place|Meteor:Space object|Black hole:Space mystery|Eclipse:Rare sky event|Puddle:Rainy day sight
      Dew:Early morning sight|Jungle:Wild green place|Cliff:Coastal danger|Seashell:Beach item|Hail:Icy weather|Moss:Small green plant`],
    ['tech', 'School, work and tech', `
      Homework:School task|Exam:School stress|Wi-Fi:Home technology|Password:Online security|Robot:Smart machine|Video call:Online communication|Printer:Office machine|Calculator:Maths tool
      Headphones:Audio gadget|Backpack:Student item|Whiteboard:Classroom item|Detention:School punishment|School uniform:Formal clothing|Group project:Student task|Boss:Workplace person|Meeting:Office event
      Payday:Good work day|Job interview:Nervous work moment|Smartwatch:Wearable gadget|Drone:Camera gadget|Emoji:Used in messages|Selfie stick:Phone accessory|Search history:Private phone data|Low battery:Phone problem
      Typing:Computer skill|Keyboard:Computer part|Computer virus:Tech problem|Software update:Device maintenance|Autocorrect:Texting feature|Online shopping:Internet habit|Group chat:Messaging feature|Field trip:Fun school day
      Science lab:School room|Lunch break:Part of the workday|Photocopier:Office machine|Presentation:Public speaking|Screenshot:Phone feature|Video game:Screen entertainment`],
  ];

  root.WORD_PACKS = RAW.map(([id, name, text]) => ({
    id,
    name,
    words: text.trim().split(/[|\n]/).map((entry) => {
      const [word, hint] = entry.split(':');
      return { word: word.trim(), hint: hint.trim() };
    }),
  }));

  if (typeof module !== 'undefined') module.exports = root.WORD_PACKS;
})(typeof globalThis !== 'undefined' ? globalThis : this);

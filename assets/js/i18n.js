var LANGUAGE_KEY = "pawhome-language";
var ATTRIBUTE_NAMES = ["placeholder", "aria-label", "title", "alt"];
var originalText = new WeakMap();
var lastTranslatedText = new WeakMap();
var originalAttributes = new WeakMap();
var lastTranslatedAttributes = new WeakMap();

var KHMER = {
  "home": "ទំព័រដើម",
  "adopt a pet": "ចិញ្ចឹមសត្វចិញ្ចឹម",
  "pet shop": "ហាងលក់សម្ភារៈសត្វចិញ្ចឹម",
  "send a request": "ផ្ញើសំណើ",
  "pet care": "ការថែទាំសត្វចិញ្ចឹម",
  "about us": "អំពីយើង",
  "care guides": "មគ្គុទ្ទេសក៍ថែទាំ",
  "hospital listings": "បញ្ជីមន្ទីរពេទ្យ",
  "veterinary services": "សេវាពេទ្យសត្វ",
  "health & wellness": "សុខភាព និងសុខុមាលភាព",
  "change language": "ប្តូរភាសា",
  "pawhome": "PawHome",
  "every paw deserves a loving home.": "សត្វចិញ្ចឹមគ្រប់ក្បាលសមនឹងទទួលបានផ្ទះដ៏កក់ក្តៅ។",
  "my account": "គណនីរបស់ខ្ញុំ",
  "dashboard": "ផ្ទាំងគ្រប់គ្រង",
  "add animal": "បន្ថែមសត្វ",
  "log out": "ចាកចេញ",
  "join us": "ចូលរួមជាមួយយើង",
  "main navigation": "ម៉ឺនុយចម្បង",
  "open navigation menu": "បើកម៉ឺនុយ",
  "close navigation menu": "បិទម៉ឺនុយ",
  "care guides": "មគ្គុទ្ទេសក៍ថែទាំ",
  "health & wellness": "សុខភាព និងសុខុមាលភាព",
  "adopt a pet | pawhome": "ចិញ្ចឹមសត្វ | PawHome",
  "pet dashboard | pawhome": "ផ្ទាំងគ្រប់គ្រង | PawHome",
  "pet care & vet hub | pawhome": "ការថែទាំសត្វ និងសេវាពេទ្យសត្វ | PawHome",
  "welcome back | pawhome": "សូមស្វាគមន៍មកវិញ | PawHome",
  "create an account | pawhome": "បង្កើតគណនី | PawHome",
  "your profile | pawhome": "ប្រវត្តិរូបរបស់អ្នក | PawHome",
  "shop product | pawhome": "ផលិតផលហាង | PawHome",
  "pet profile | pawhome": "ប្រវត្តិរូបសត្វ | PawHome",
  "send a request | pawhome": "ផ្ញើសំណើ | PawHome",
  "pet shop | pawhome": "ហាងសត្វចិញ្ចឹម | PawHome",
  "meet a new friend | pawhome": "ជួបមិត្តថ្មី | PawHome",
  "your favorite pets | pawhome": "សត្វចិញ្ចឹមដែលអ្នកចូលចិត្ត | PawHome",
  "pawhome | every paw deserves a loving home": "PawHome | សត្វចិញ្ចឹមគ្រប់ក្បាលសមនឹងទទួលបានផ្ទះដ៏កក់ក្តៅ",

  "every paw deserves a loving home": "សត្វចិញ្ចឹមគ្រប់ក្បាលសមនឹងទទួលបានផ្ទះដ៏កក់ក្តៅ",
  "find your new": "ស្វែងរក",
  "best friend.": "មិត្តល្អបំផុតរបស់អ្នក។",
  "meet adoptable pets, learn what responsible care looks like, and find thoughtful essentials for every new beginning.": "ស្វែងយល់ពីសត្វដែលកំពុងស្វែងរកផ្ទះ រៀនពីការថែទាំប្រកបដោយទំនួលខុសត្រូវ និងស្វែងរកសម្ភារៈចាំបាច់សម្រាប់ការចាប់ផ្តើមថ្មី។",
  "explore pet shop": "មើលហាងសត្វចិញ្ចឹម",
  "adoption-first": "អាទិភាពលើការចិញ្ចឹម",
  "care for every chapter": "ថែទាំគ្រប់ដំណាក់កាល",
  "find your kind of love": "ស្វែងរកក្តីស្រឡាញ់របស់អ្នក",
  "they're closer than you think": "ពួកគេនៅជិតអ្នកជាងដែលអ្នកគិត",
  "featured adoptable pets": "សត្វពិសេសកំពុងស្វែងរកផ្ទះ",
  "take a look around. someone special might just catch your eye.": "សូមមើលជុំវិញ។ ប្រហែលជាមានមិត្តពិសេសម្នាក់កំពុងរង់ចាំអ្នក។",
  "a thoughtful first step": "ជំហានដំបូងដោយយកចិត្តទុកដាក់",
  "how adoption works": "របៀបចិញ្ចឹមសត្វ",
  "we make it easier to begin a lifelong friendship with care and confidence.": "យើងជួយឱ្យអ្នកចាប់ផ្តើមមិត្តភាពយូរអង្វែងដោយភាពកក់ក្តៅ និងទំនុកចិត្ត។",
  "find your match": "ស្វែងរកមិត្តដែលស័ក្តិសម",
  "browse pet profiles and learn about each companion's personality, needs, and story.": "មើលប្រវត្តិរូបសត្វ និងស្វែងយល់ពីអត្តចរិត តម្រូវការ និងរឿងរ៉ាវរបស់ពួកគេ។",
  "get to know them": "ស្គាល់ពួកគេឱ្យកាន់តែច្បាស់",
  "ask questions and make time to understand whether your home is the right fit.": "សួរសំណួរ និងចំណាយពេលស្វែងយល់ថាតើផ្ទះរបស់អ្នកស័ក្តិសមដែរឬទេ។",
  "welcome them home": "ស្វាគមន៍ពួកគេមកផ្ទះ",
  "prepare for a gentle transition and a lifetime of responsible, loving care.": "រៀបចំការផ្លាស់ប្តូរដោយទន់ភ្លន់ និងការថែទាំប្រកបដោយទំនួលខុសត្រូវ និងក្តីស្រឡាញ់។",
  "why pawhome": "ហេតុអ្វីជ្រើស PawHome",
  "a kinder path to a forever home.": "មាគ៌ាប្រកបដោយក្តីមេត្តាឆ្ពោះទៅកាន់ផ្ទះអចិន្ត្រៃយ៍។",
  "every pawhome journey starts with the belief that pets deserve safe, loving homes and people deserve support as they care for them.": "ដំណើររបស់ PawHome ចាប់ផ្តើមពីជំនឿថា សត្វចិញ្ចឹមសមនឹងទទួលបានផ្ទះដែលមានសុវត្ថិភាព និងក្តីស្រឡាញ់ ហើយម្ចាស់សត្វក៏សមនឹងទទួលបានការគាំទ្រក្នុងការថែទាំពួកគេដែរ។",
  "adoption comes first": "ការចិញ្ចឹមជាអាទិភាព",
  "we put meaningful connections between pets and adopters at the heart of the experience.": "យើងផ្តោតលើការបង្កើតចំណងដ៏មានន័យរវាងសត្វចិញ្ចឹម និងអ្នកចិញ្ចឹម។",
  "care beyond adoption": "ការថែទាំបន្តក្រោយការចិញ្ចឹម",
  "practical guides and thoughtful essentials support every chapter of life together.": "មគ្គុទ្ទេសក៍មានប្រយោជន៍ និងសម្ភារៈចាំបាច់ជួយគាំទ្រគ្រប់ដំណាក់កាលនៃជីវិតរួមគ្នា។",
  "little things that help": "របស់តូចៗដែលជួយបាន",
  "ready for their next chapter?": "ត្រៀមសម្រាប់ដំណាក់កាលថ្មីហើយឬនៅ?",
  "explore everyday essentials selected with your pet's comfort in mind.": "ស្វែងរកសម្ភារៈប្រើប្រាស់ប្រចាំថ្ងៃដែលបានជ្រើសរើសដោយគិតពីផាសុកភាពរបស់សត្វចិញ្ចឹម។",
  "food & treats": "អាហារ និងអាហារសម្រន់",
  "toys & play": "ប្រដាប់ក្មេងលេង និងការលេង",
  "cozy comforts": "ភាពកក់ក្តៅ",
  "here for every paw": "នៅទីនេះសម្រាប់សត្វគ្រប់ក្បាល",
  "good care grows with your friendship.": "ការថែទាំល្អរីកចម្រើនជាមួយមិត្តភាពរបស់អ្នក។",
  "explore helpful guides, wellness resources, and clearly labeled sample hospital listings. no real partnerships are claimed.": "ស្វែងរកមគ្គុទ្ទេសក៍មានប្រយោជន៍ ធនធានសុខុមាលភាព និងបញ្ជីមន្ទីរពេទ្យគំរូដែលបានបញ្ជាក់ច្បាស់។ មិនមានការអះអាងថាជាដៃគូពិតប្រាកដទេ។",
  "explore pet care": "ស្វែងយល់ពីការថែទាំសត្វ",
  "view sample hospital listings": "មើលបញ្ជីមន្ទីរពេទ្យគំរូ",
  "kind words": "ពាក្យពេចន៍ដ៏កក់ក្តៅ",
  "stories that start with a paw.": "រឿងរ៉ាវដែលចាប់ផ្តើមពីស្នាមជើងតូចៗ។",
  "illustrative demo testimonials for this project prototype.": "មតិយោបល់គំរូសម្រាប់គម្រោងសាកល្បងនេះ។",
  "\"we took our time finding the right fit, and now our quiet evenings have a very happy new routine.\"": "«យើងបានចំណាយពេលស្វែងរកមិត្តដែលស័ក្តិសម ហើយឥឡូវនេះពេលល្ងាចដ៏ស្ងប់ស្ងាត់របស់យើងមានទម្លាប់ថ្មីដ៏រីករាយ។»",
  "\"the care tips helped us prepare and made those first days together feel a little less daunting.\"": "«គន្លឹះថែទាំបានជួយយើងរៀបចំខ្លួន និងធ្វើឱ្យថ្ងៃដំបូងៗជាមួយគ្នាមានភាពងាយស្រួលជាងមុន។»",
  "\"we found a companion whose personality feels like they were always meant to be part of our family.\"": "«យើងបានរកឃើញមិត្តម្នាក់ដែលមានអត្តចរិតដូចជាគាត់តែងតែជាសមាជិកគ្រួសាររបស់យើង។»",
  "- pawhome adopter · demo testimonial": "— អ្នកចិញ្ចឹម PawHome · មតិយោបល់គំរូ",
  "a home changes everything": "ផ្ទះមួយអាចផ្លាស់ប្តូរគ្រប់យ៉ាង",
  "every pet deserves a": "សត្វចិញ្ចឹមគ្រប់ក្បាលសមនឹងទទួលបាន",
  "soft place to land.": "ផ្ទះដ៏កក់ក្តៅ និងមានសុវត្ថិភាព។",
  "find your match": "ស្វែងរកមិត្តដែលស័ក្តិសម",

  "find your companion": "ស្វែងរកមិត្តរបស់អ្នក",
  "all paws, all personalities.": "មិត្តគ្រប់ប្រភេទ និងអត្តចរិតគ្រប់បែប។",
  "browse our available animals and find a new friend to welcome home.": "មើលសត្វដែលកំពុងស្វែងរកផ្ទះ ហើយស្វែងរកមិត្តថ្មីដើម្បីស្វាគមន៍មកផ្ទះ។",
  "all friends": "មិត្តទាំងអស់",
  "dogs": "សត្វឆ្កែ",
  "cats": "សត្វឆ្មា",
  "rabbits": "ទន្សាយ",
  "birds": "បក្សី",
  "other": "ផ្សេងៗ",
  "others": "ផ្សេងៗ",
  "favorites": "ចំណូលចិត្ត",
  "♡ favorites": "♡ ចំណូលចិត្ត",
  "add animal": "បន្ថែមសត្វ",
  "no new friends found": "រកមិនឃើញមិត្តថ្មីទេ",
  "try a different search or pick another category.": "សាកល្បងស្វែងរកពាក្យផ្សេង ឬជ្រើសរើសប្រភេទផ្សេង។",
  "clear filters": "សម្អាតតម្រង",
  "filter pets by species": "ត្រងសត្វតាមប្រភេទ",
  "ready to meet you": "ត្រៀមជួបអ្នក",
  "adopted": "បានចិញ្ចឹមរួច",
  "meet": "ជួប",
  "save favorite": "រក្សាទុកក្នុងចំណូលចិត្ត",
  "saved": "បានរក្សាទុក",
  "all pets": "សត្វទាំងអស់",
  "showing": "កំពុងបង្ហាញ",
  "friends": "មិត្ត",
  "meet the pets": "ជួបសត្វចិញ្ចឹម",

  "the ones you love": "មិត្តដែលអ្នកស្រឡាញ់",
  "your heart's list.": "បញ្ជីមិត្តក្នុងបេះដូងរបស់អ្នក។",
  "all the little faces that made you stop and smile.": "មិត្តតូចៗទាំងអស់ដែលធ្វើឱ្យអ្នកឈប់មើល និងញញឹម។",
  "clear all": "សម្អាតទាំងអស់",
  "your list is waiting to be loved.": "បញ្ជីរបស់អ្នកកំពុងរង់ចាំមិត្តថ្មី។",
  "save a pet that catches your eye and you'll find them here.": "រក្សាទុកសត្វដែលអ្នកចាប់អារម្មណ៍ ហើយអ្នកនឹងឃើញពួកគេនៅទីនេះ។",
  "keep your favorites close.": "រក្សាមិត្តដែលអ្នកចូលចិត្តនៅជិតអ្នក។",
  "log in": "ចូលគណនី",
  "create an account": "បង្កើតគណនី",
  "to save your favorite friends.": "ដើម្បីរក្សាទុកមិត្តដែលអ្នកចូលចិត្ត។",
  "explore pets": "មើលសត្វចិញ្ចឹម",
  "remove all pets from your favorites?": "លុបសត្វទាំងអស់ចេញពីចំណូលចិត្តរបស់អ្នកមែនទេ?",
  "remove all": "លុបទាំងអស់",

  "a little something for your best friend": "របស់ល្អៗសម្រាប់មិត្តល្អបំផុតរបស់អ្នក",
  "the pawhome shop.": "ហាង PawHome។",
  "thoughtful essentials for every little life.": "សម្ភារៈចាំបាច់ដែលគិតគូរពីសត្វតូចៗគ្រប់ប្រភេទ។",
  "everything": "ទាំងអស់",
  "your cart": "កន្ត្រកទំនិញ",
  "salmon & oat bites": "នំត្រីសាម៉ុង និងស្រូវអូត",
  "wholesome, oven-baked treats for happy training days.": "អាហារសម្រន់ដុតក្នុងឡដែលមានជីវជាតិ សម្រាប់ការហ្វឹកហាត់ដ៏រីករាយ។",
  "everyday dog food": "អាហារឆ្កែប្រចាំថ្ងៃ",
  "balanced chicken and brown rice recipe for adult dogs.": "រូបមន្តមានតុល្យភាពពីសាច់មាន់ និងអង្ករសម្រូប សម្រាប់ឆ្កែពេញវ័យ។",
  "feather play wand": "ដំបងលេងរោមបក្សី",
  "a bright, interactive wand for curious cats.": "ដំបងលេងពណ៌ស្រស់ស្អាត សម្រាប់ឆ្មាចង់ដឹងចង់ឃើញ។",
  "rope & tug toy": "ប្រដាប់លេងខ្សែពួរ",
  "a sturdy cotton rope for playtime and gentle tugging.": "ខ្សែពួរកប្បាសរឹងមាំសម្រាប់លេង និងទាញថ្នមៗ។",
  "gentle grooming brush": "ច្រាសថែរក្សារោមទន់ភ្លន់",
  "a comfortable everyday brush for a glossy, healthy coat.": "ច្រាសប្រើប្រចាំថ្ងៃដែលងាយស្រួល សម្រាប់រោមរលោង និងមានសុខភាពល្អ។",
  "cloud-soft pet bed": "គ្រែសត្វទន់ដូចពពក",
  "a cozy, washable nest for long afternoon naps.": "កន្លែងគេងកក់ក្តៅ អាចបោកសម្អាតបាន សម្រាប់គេងសម្រាកពេលរសៀល។",
  "foldable travel bowl": "ចានបត់សម្រាប់ធ្វើដំណើរ",
  "a lightweight, easy-clean bowl for walks and adventures.": "ចានស្រាល ងាយសម្អាត សម្រាប់ដើរលេង និងដំណើរកម្សាន្ត។",
  "everyday pet carrier": "កាបូបដាក់សត្វប្រចាំថ្ងៃ",
  "a ventilated, comfortable carrier for little companions.": "កាបូបដាក់សត្វមានខ្យល់ចេញចូល និងមានផាសុកភាពសម្រាប់មិត្តតូចៗ។",
  "questions about the shop?": "មានសំណួរអំពីហាងមែនទេ?",
  "talk to the shop owner": "ទាក់ទងម្ចាស់ហាង",
  "call or message our seller for help with your order or products.": "ទូរស័ព្ទ ឬផ្ញើសារទៅអ្នកលក់ ដើម្បីទទួលជំនួយអំពីការកម្មង់ ឬផលិតផល។",
  "call 066416039": "ទូរស័ព្ទ 066416039",
  "message seller on telegram": "ផ្ញើសារទៅអ្នកលក់តាម Telegram",
  "your pawhome orders": "ការកម្មង់ PawHome របស់អ្នក",
  "recent checkouts": "ការទិញថ្មីៗ",
  "pawhome shop": "ហាង PawHome",
  "subtotal": "សរុបរង",
  "place demo order": "ធ្វើការកម្មង់សាកល្បង",
  "demo checkout only. no payment will be collected.": "ការទូទាត់សាកល្បងប៉ុណ្ណោះ។ មិនមានការប្រមូលប្រាក់ទេ។",
  "your cart is taking a little nap.": "កន្ត្រករបស់អ្នកកំពុងសម្រាកបន្តិច។",
  "add something thoughtful for your best friend.": "បន្ថែមរបស់ល្អៗសម្រាប់មិត្តល្អបំផុតរបស់អ្នក។",
  "add to cart": "បន្ថែមទៅកន្ត្រក",
  "remove": "លុបចេញ",
  "each": "ក្នុងមួយ",
  "delete this product from the shop?": "លុបផលិតផលនេះចេញពីហាងមែនទេ?",
  "delete": "លុប",
  "place this demo order and clear your cart?": "ធ្វើការកម្មង់សាកល្បងនេះ ហើយសម្អាតកន្ត្រកមែនទេ?",
  "place order": "ធ្វើការកម្មង់",
  "your demo orders will show up here after checkout.": "ការកម្មង់សាកល្បងរបស់អ្នកនឹងបង្ហាញនៅទីនេះបន្ទាប់ពីទូទាត់។",

  "good care, for every kind of friend": "ការថែទាំល្អសម្រាប់មិត្តគ្រប់ប្រភេទ",
  "a little care goes a long way.": "ការយកចិត្តទុកដាក់បន្តិចអាចផ្លាស់ប្តូរបានច្រើន។",
  "kind, practical guidance and sample veterinary listings for every chapter of life together.": "ការណែនាំប្រកបដោយក្តីមេត្តា និងមានប្រយោជន៍ ព្រមទាំងបញ្ជីសេវាពេទ្យសត្វគំរូសម្រាប់គ្រប់ដំណាក់កាលនៃជីវិតរួមគ្នា។",
  "book a service": "កក់សេវាកម្ម",
  "book this service": "កក់សេវានេះ",
  "about us": "អំពីយើង",
  "sample hospital listings": "បញ្ជីមន្ទីរពេទ្យគំរូ",
  "sample pet hospital listings": "បញ្ជីមន្ទីរពេទ្យសត្វគំរូ",
  "services": "សេវាកម្ម",
  "wellness tips": "គន្លឹះសុខុមាលភាព",
  "a softer place to land": "កន្លែងស្នាក់នៅដ៏កក់ក្តៅ",
  "about pawhome": "អំពី PawHome",
  "we believe every pet deserves to feel safe, seen, and at home. pawhome brings adopters, rescue partners, and pet-care resources together to help more good days begin.": "យើងជឿថាសត្វចិញ្ចឹមគ្រប់ក្បាលសមនឹងមានសុវត្ថិភាព ទទួលបានការយកចិត្តទុកដាក់ និងមានអារម្មណ៍ថានៅផ្ទះ។ PawHome ភ្ជាប់អ្នកចិញ្ចឹម ដៃគូសង្គ្រោះ និងធនធានថែទាំសត្វ ដើម្បីចាប់ផ្តើមថ្ងៃល្អៗបន្ថែមទៀត។",
  "small team. big heart.": "ក្រុមតូច បេះដូងធំ។",
  "rescue advocates, pet parents, and care professionals working toward happier homes.": "អ្នកគាំទ្រការសង្គ្រោះសត្វ ម្ចាស់សត្វ និងអ្នកជំនាញថែទាំ ដែលខិតខំធ្វើឱ្យគ្រួសារកាន់តែមានសុភមង្គល។",
  "learn at your own pace": "រៀនតាមល្បឿនរបស់អ្នក",
  "pet care guides": "មគ្គុទ្ទេសក៍ថែទាំសត្វ",
  "good people, good paws": "មនុស្សល្អ មិត្តសត្វល្អ",
  "hospital names, locations, and hours are illustrative demo data only and are not real partner clinics. call 066416039 to contact pawhome.": "ឈ្មោះមន្ទីរពេទ្យ ទីតាំង និងម៉ោងធ្វើការ គឺជាទិន្នន័យគំរូប៉ុណ្ណោះ មិនមែនជាគ្លីនិកដៃគូពិតទេ។ ទូរស័ព្ទ 066416039 ដើម្បីទាក់ទង PawHome។",
  "need real veterinary advice?": "ត្រូវការយោបល់ពីពេទ្យសត្វមែនទេ?",
  "contact our doctors on telegram": "ទាក់ទងពេទ្យសត្វរបស់យើងតាម Telegram",
  "choose a doctor to message directly.": "ជ្រើសរើសពេទ្យសត្វដើម្បីផ្ញើសារដោយផ្ទាល់។",
  "choose a doctor to message on telegram": "ជ្រើសរើសពេទ្យសត្វដើម្បីផ្ញើសារតាម Telegram",
  "pet care sections": "ផ្នែកការថែទាំសត្វ",
  "here when you need us": "នៅទីនេះនៅពេលអ្នកត្រូវការ",
  "veterinary services": "សេវាពេទ្យសត្វ",
  "make a reservation": "កក់ពេលណាត់ជួប",
  "reservation details": "ព័ត៌មានលម្អិតនៃការណាត់ជួប",
  "fill in your contact details and preferred appointment.": "បំពេញព័ត៌មានទំនាក់ទំនង និងពេលវេលាណាត់ជួបដែលអ្នកចង់បាន។",
  "your name": "ឈ្មោះរបស់អ្នក",
  "email": "អ៊ីមែល",
  "phone number": "លេខទូរស័ព្ទ",
  "pet type": "ប្រភេទសត្វ",
  "dog": "ឆ្កែ",
  "cat": "ឆ្មា",
  "bird": "បក្សី",
  "rabbit": "ទន្សាយ",
  "service": "សេវាកម្ម",
  "choose a service": "ជ្រើសរើសសេវាកម្ម",
  "vaccinations": "ការចាក់វ៉ាក់សាំង",
  "wellness checkups": "ការពិនិត្យសុខភាព",
  "gentle grooming": "ការថែរក្សារោមដោយទន់ភ្លន់",
  "surgery & treatment": "ការវះកាត់ និងព្យាបាល",
  "preferred day": "ថ្ងៃដែលចង់បាន",
  "preferred time": "ម៉ោងដែលចង់បាន",
  "notes (optional)": "កំណត់ចំណាំ (មិនចាំបាច់)",
  "cancel": "បោះបង់",
  "request reservation": "ស្នើសុំការណាត់ជួប",
  "the little things matter": "រឿងតូចៗក៏សំខាន់ដែរ",
  "everyday wellness tips": "គន្លឹះសុខុមាលភាពប្រចាំថ្ងៃ",
  "keep fresh, clean water available throughout the day.": "ត្រូវមានទឹកស្អាត និងស្រស់ជានិច្ចពេញមួយថ្ងៃ។",
  "choose nutrition and exercise that suit your pet's age and species.": "ជ្រើសរើសអាហារ និងលំហាត់ប្រាណឱ្យសមនឹងអាយុ និងប្រភេទសត្វរបស់អ្នក។",
  "make room for play, enrichment, rest, and positive social time.": "ផ្តល់ពេលសម្រាប់លេង រៀនស្វែងយល់ សម្រាក និងទំនាក់ទំនងល្អៗ។",
  "plan regular wellness visits with a trusted veterinarian.": "រៀបចំការពិនិត្យសុខភាពជាប្រចាំជាមួយពេទ្យសត្វដែលអ្នកទុកចិត្ត។",
  "contact a vet promptly if your pet's health or behavior changes.": "ទាក់ទងពេទ្យសត្វភ្លាមៗ ប្រសិនបើសុខភាព ឬអាកប្បកិរិយារបស់សត្វអ្នកប្រែប្រួល។",
  "these general tips are not a substitute for advice from a qualified veterinarian.": "គន្លឹះទូទៅទាំងនេះមិនអាចជំនួសការណែនាំពីពេទ្យសត្វដែលមានជំនាញបានទេ។",

  "welcome back.": "សូមស្វាគមន៍មកវិញ។",
  "back to pawhome": "ត្រឡប់ទៅ PawHome",
  "← back to pawhome": "← ត្រឡប់ទៅ PawHome",
  "your pawhome account": "គណនី PawHome របស់អ្នក",
  "your favorite faces missed you.": "មិត្តដែលអ្នកចូលចិត្តកំពុងរង់ចាំអ្នក។",
  "email address": "អាសយដ្ឋានអ៊ីមែល",
  "password": "ពាក្យសម្ងាត់",
  "show": "បង្ហាញ",
  "hide": "លាក់",
  "show password": "បង្ហាញពាក្យសម្ងាត់",
  "hide password": "លាក់ពាក្យសម្ងាត់",
  "enter your password": "បញ្ចូលពាក្យសម្ងាត់របស់អ្នក",
  "try the demo": "សាកល្បងគំរូ",
  "new to pawhome?": "ថ្មីនៅ PawHome មែនទេ?",
  "home is wherever": "ផ្ទះគឺជាកន្លែងណាក៏ដោយ",
  "my person is.": "ដែលមនុស្សរបស់ខ្ញុំនៅទីនោះ។",
  "\"home is wherever": "«ផ្ទះគឺជាកន្លែងណាក៏ដោយ",
  "my person is.\"": "មនុស្សរបស់ខ្ញុំនៅទីនោះ។»",
  "there's a friend waiting for you.": "មានមិត្តម្នាក់កំពុងរង់ចាំអ្នក។",
  "good to have you here": "រីករាយដែលអ្នកមកដល់",
  "make yourself at home.": "សូមមានអារម្មណ៍ដូចនៅផ្ទះ។",
  "save your favorites and find your perfect match.": "រក្សាទុកមិត្តដែលអ្នកចូលចិត្ត និងស្វែងរកមិត្តដែលស័ក្តិសម។",
  "what should we call you?": "តើយើងគួរហៅអ្នកថាអ្វី?",
  "confirm password": "បញ្ជាក់ពាក្យសម្ងាត់",
  "at least 6 characters": "យ៉ាងហោចណាស់ ៦ តួអក្សរ",
  "type it again": "វាយម្តងទៀត",
  "already have an account?": "មានគណនីរួចហើយមែនទេ?",
  "a little more love": "ក្តីស្រឡាញ់បន្ថែមបន្តិច",
  "for both of us.": "សម្រាប់យើងទាំងពីរ។",
  "start your next chapter together.": "ចាប់ផ្តើមដំណាក់កាលថ្មីជាមួយគ្នា។",
  "create account": "បង្កើតគណនី",

  "we're listening": "យើងកំពុងស្តាប់",
  "what would you like to see?": "តើអ្នកចង់ឃើញអ្វី?",
  "tell the pawhome admin about an animal you'd like us to list, a shop item you're looking for, or another idea.": "ប្រាប់អ្នកគ្រប់គ្រង PawHome អំពីសត្វដែលអ្នកចង់ឱ្យយើងបង្ហោះ ផលិតផលដែលអ្នកកំពុងស្វែងរក ឬគំនិតផ្សេងទៀត។",
  "phone number (optional)": "លេខទូរស័ព្ទ (មិនចាំបាច់)",
  "location (optional)": "ទីតាំង (មិនចាំបាច់)",
  "city, province or area": "ក្រុង ខេត្ត ឬតំបន់",
  "what is your request about?": "តើសំណើរបស់អ្នកទាក់ទងនឹងអ្វី?",
  "an animal you'd like us to list": "សត្វដែលអ្នកចង់ឱ្យយើងបង្ហោះ",
  "a shop item or product": "ទំនិញ ឬផលិតផលក្នុងហាង",
  "something else": "អ្វីផ្សេងទៀត",
  "your message": "សាររបស់អ្នក",
  "share what you're hoping to see...": "ប្រាប់យើងអំពីអ្វីដែលអ្នកចង់ឃើញ...",
  "send request": "ផ្ញើសំណើ",
  "this demo saves requests in this browser. an admin using the same browser can review them in the pet dashboard.": "គំរូនេះរក្សាទុកសំណើនៅក្នុងកម្មវិធីរុករកនេះ។ អ្នកគ្រប់គ្រងដែលប្រើកម្មវិធីរុករកដូចគ្នាអាចពិនិត្យមើលវានៅក្នុងផ្ទាំងគ្រប់គ្រងសត្វ។",
  "user submissions": "សំណើពីអ្នកប្រើប្រាស់",
  "customer request inbox": "ប្រអប់សំណើអតិថិជន",
  "request inbox": "ប្រអប់សំណើ",
  "customer requests.": "សំណើអតិថិជន។",
  "review requests submitted by pawhome users.": "ពិនិត្យសំណើដែលបានដាក់ស្នើដោយអ្នកប្រើប្រាស់ PawHome។",

  "your pawhome story": "រឿងរ៉ាវ PawHome របស់អ្នក",
  "my profile.": "ប្រវត្តិរូបរបស់ខ្ញុំ។",
  "profile details": "ព័ត៌មានប្រវត្តិរូប",
  "edit your profile": "កែសម្រួលប្រវត្តិរូប",
  "profile photo": "រូបថតប្រវត្តិរូប",
  "jpg, png or webp · up to 1 mb": "JPG, PNG ឬ WEBP · ទំហំមិនលើស ១ MB",
  "optional": "មិនចាំបាច់",
  "choose photo": "ជ្រើសរើសរូបថត",
  "nickname": "ឈ្មោះហៅក្រៅ",
  "save profile": "រក្សាទុកប្រវត្តិរូប",
  "little paws, big love": "ជើងតូចៗ ក្តីស្រឡាញ់ធំធេង",
  "pets in your care": "សត្វដែលអ្នកកំពុងថែទាំ",
  "your adoption story starts here.": "រឿងរ៉ាវនៃការចិញ្ចឹមរបស់អ្នកចាប់ផ្តើមនៅទីនេះ។",
  "when you adopt a pet, you can follow their journey right here.": "ពេលអ្នកចិញ្ចឹមសត្វ អ្នកអាចតាមដានដំណើររបស់ពួកគេនៅទីនេះ។",
  "every chapter matters": "គ្រប់ដំណាក់កាលសុទ្ធតែសំខាន់",
  "adoption history": "ប្រវត្តិការចិញ្ចឹម",
  "pet": "សត្វចិញ្ចឹម",
  "return details": "ព័ត៌មានលម្អិតនៃការប្រគល់ត្រឡប់",
  "edit": "កែសម្រួល",
  "change": "ប្តូរ",
  "current photo": "រូបថតបច្ចុប្បន្ន",
  "current image saved": "បានរក្សាទុករូបភាពបច្ចុប្បន្ន",
  "your profile could not be saved. check browser storage and try again.": "មិនអាចរក្សាទុកប្រវត្តិរូបរបស់អ្នកបានទេ។ សូមពិនិត្យទំហំផ្ទុកក្នុងកម្មវិធីរុករក ហើយសាកល្បងម្តងទៀត។",

  "pet management": "ការគ្រប់គ្រងសត្វ",
  "add a pet.": "បន្ថែមសត្វ។",
  "create a clear profile for a pet waiting for a loving home.": "បង្កើតប្រវត្តិរូបច្បាស់លាស់សម្រាប់សត្វដែលកំពុងរង់ចាំផ្ទះដ៏កក់ក្តៅ។",
  "pet image": "រូបភាពសត្វ",
  "pet photo": "រូបថតសត្វ",
  "choose a clear image of this pet.": "ជ្រើសរើសរូបភាពច្បាស់ល្អរបស់សត្វនេះ។",
  "name": "ឈ្មោះ",
  "category": "ប្រភេទ",
  "breed": "ពូជ",
  "age": "អាយុ",
  "status": "ស្ថានភាព",
  "available": "កំពុងស្វែងរកផ្ទះ",
  "returned": "បានប្រគល់ត្រឡប់",
  "choose image": "ជ្រើសរើសរូបភាព",
  "choose an image": "ជ្រើសរើសរូបភាព",
  "click to browse your device": "ចុចដើម្បីរកមើលក្នុងឧបករណ៍របស់អ្នក",
  "description": "ការពិពណ៌នា",
  "location": "ទីតាំង",
  "complete location": "បំពេញទីតាំង",
  "add pet": "បន្ថែមសត្វ",
  "cancel edit": "បោះបង់ការកែសម្រួល",
  "add a new friend": "បន្ថែមមិត្តថ្មី",
  "save changes": "រក្សាទុកការផ្លាស់ប្តូរ",
  "edit pet": "កែសម្រួលព័ត៌មានសត្វ",
  "delete pet": "លុបសត្វ",
  "shop management": "ការគ្រប់គ្រងហាង",
  "add a product.": "បន្ថែមផលិតផល។",
  "add or update a pawhome shop item.": "បន្ថែម ឬកែប្រែទំនិញក្នុងហាង PawHome។",
  "product photo": "រូបថតផលិតផល",
  "choose a clear image of this product.": "ជ្រើសរើសរូបភាពច្បាស់ល្អរបស់ផលិតផលនេះ។",
  "product name": "ឈ្មោះផលិតផល",
  "food": "អាហារ",
  "toys": "ប្រដាប់ក្មេងលេង",
  "grooming": "ការថែរក្សារោម",
  "beds": "គ្រែ",
  "accessories": "គ្រឿងបន្ថែម",
  "price (usd)": "តម្លៃ (ដុល្លារអាមេរិក)",
  "product image": "រូបភាពផលិតផល",
  "add product": "បន្ថែមផលិតផល",
  "cancel": "បោះបង់",

  "pawhome partner space": "កន្លែងដៃគូ PawHome",
  "give each pet a profile and keep their home-finding journey up to date.": "បង្កើតប្រវត្តិរូបសម្រាប់សត្វនីមួយៗ និងធ្វើបច្ចុប្បន្នភាពដំណើរស្វែងរកផ្ទះរបស់ពួកគេ។",
  "pawhome activity": "សកម្មភាព PawHome",
  "dashboard overview": "សង្ខេបផ្ទាំងគ្រប់គ្រង",
  "customer orders": "ការកម្មង់របស់អតិថិជន",
  "review purchases, customer details, and order totals.": "ពិនិត្យការទិញ ព័ត៌មានអតិថិជន និងចំនួនទឹកប្រាក់សរុប។",
  "shop activity": "សកម្មភាពហាង",
  "view": "មើល",
  "service bookings": "ការកក់សេវាកម្ម",
  "review appointment details and approve booking requests.": "ពិនិត្យព័ត៌មានណាត់ជួប និងអនុម័តសំណើកក់។",
  "pet care": "ការថែទាំសត្វ",
  "customer requests": "សំណើអតិថិជន",
  "read messages, contact details, and attached photos.": "អានសារ ព័ត៌មានទំនាក់ទំនង និងរូបថតភ្ជាប់។",
  "community": "សហគមន៍",
  "adoptions & returns": "ការចិញ្ចឹម និងការប្រគល់ត្រឡប់",
  "review adopter details and adoption or return history.": "ពិនិត្យព័ត៌មានអ្នកចិញ្ចឹម និងប្រវត្តិការចិញ្ចឹម ឬការប្រគល់ត្រឡប់។",
  "adoption activity": "សកម្មភាពការចិញ្ចឹម",
  "pet profile": "ប្រវត្តិរូបសត្វ",
  "the pawhome family": "គ្រួសារ PawHome",
  "pet listings": "បញ្ជីសត្វ",
  "shop inventory": "ស្តុកហាង",
  "add a store item": "បន្ថែមទំនិញក្នុងហាង",
  "add a product to make it available in the pawhome shop.": "បន្ថែមផលិតផលដើម្បីដាក់លក់ក្នុងហាង PawHome។",
  "add to shop": "បន្ថែមទៅហាង",
  "activity": "សកម្មភាព",
  "service booking requests": "សំណើកក់សេវាកម្ម",
  "review the requested service, pet, and preferred appointment time.": "ពិនិត្យសេវាកម្ម សត្វ និងពេលវេលាណាត់ជួបដែលបានស្នើសុំ។",
  "from the pawhome community": "ពីសហគមន៍ PawHome",
  "activity details": "ព័ត៌មានលម្អិតសកម្មភាព",
  "close activity": "បិទសកម្មភាព",
  "close details": "បិទព័ត៌មានលម្អិត",
  "pet listings": "បញ្ជីសត្វ",
  "close": "បិទ",
  "activity details": "ព័ត៌មានលម្អិតសកម្មភាព",
  "delete order": "លុបការកម្មង់",
  "delete order?": "លុបការកម្មង់មែនទេ?",
  "delete this customer order from order history?": "លុបការកម្មង់របស់អតិថិជននេះចេញពីប្រវត្តិការកម្មង់មែនទេ?",
  "could not delete record": "មិនអាចលុបកំណត់ត្រាបានទេ",
  "add an animal": "បន្ថែមសត្វ",
  "the pet was saved in this browser because the server is unavailable. it may not appear on other devices.": "សត្វនេះត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ ព្រោះម៉ាស៊ីនមេមិនអាចប្រើបាន។ វាអាចមិនបង្ហាញនៅលើឧបករណ៍ផ្សេងទៀតទេ។",
  "the pet was removed in this browser because the server is unavailable. it may still appear on other devices.": "សត្វនេះត្រូវបានលុបចេញពីកម្មវិធីរុករកនេះ ព្រោះម៉ាស៊ីនមេមិនអាចប្រើបាន។ វាអាចនៅតែបង្ហាញនៅលើឧបករណ៍ផ្សេងទៀត។",
  "pet removed locally": "បានលុបសត្វក្នុងកម្មវិធីរុករកនេះ",
  "edit this pet": "កែសម្រួលសត្វនេះ",
  "delete this pet from the pet listings?": "លុបសត្វនេះចេញពីបញ្ជីមែនទេ?",
  "delete this adoption or return from the activity history?": "លុបប្រវត្តិការចិញ្ចឹម ឬការប្រគល់ត្រឡប់នេះមែនទេ?",
  "delete activity record?": "លុបកំណត់ត្រាសកម្មភាពមែនទេ?",
  "delete record": "លុបកំណត់ត្រា",
  "approve this service reservation request?": "អនុម័តសំណើកក់សេវានេះមែនទេ?",
  "approve": "អនុម័ត",
  "orders": "ការកម្មង់",
  "requests": "សំណើ",
  "records": "កំណត់ត្រា",
  "pets": "សត្វ",
  "orders": "ការកម្មង់",

  "all paws": "សត្វគ្រប់ប្រភេទ",
  "email:": "អ៊ីមែល៖",
  "phone:": "ទូរស័ព្ទ៖",
  "household:": "គ្រួសារ៖",
  "adoption notes:": "កំណត់ចំណាំការចិញ្ចឹម៖",
  "application status:": "ស្ថានភាពសំណើ៖",
  "pending review": "កំពុងរង់ចាំពិនិត្យ",
  "application": "សំណើចិញ្ចឹម",
  "returned": "បានប្រគល់ត្រឡប់",
  "adopted": "បានចិញ្ចឹមរួច",
  "not provided": "មិនបានផ្តល់",
  "none": "គ្មាន",
  "close dialog": "បិទប្រអប់",
  "your favorite pets missed you.": "សត្វដែលអ្នកចូលចិត្តកំពុងរង់ចាំអ្នក។",
  "activity details": "ព័ត៌មានលម្អិតសកម្មភាព",

  "start your story with": "ចាប់ផ្តើមរឿងរ៉ាវរបស់អ្នកជាមួយ",
  "tell us a little about the home you can offer.": "ប្រាប់យើងបន្តិចអំពីផ្ទះដែលអ្នកអាចផ្តល់ឱ្យ។",
  "your phone number": "លេខទូរស័ព្ទរបស់អ្នក",
  "your household": "គ្រួសាររបស់អ្នក",
  "anything else we should know?": "តើមានអ្វីផ្សេងទៀតដែលយើងគួរដឹងទេ?",
  "send adoption request": "ផ្ញើសំណើចិញ្ចឹម",
  "close adoption request": "បិទសំណើចិញ្ចឹម",
  "save your adoption request for": "រក្សាទុកសំណើចិញ្ចឹមរបស់អ្នកសម្រាប់",
  "on this browser?": "នៅក្នុងកម្មវិធីរុករកនេះមែនទេ?",
  "confirm adoption request": "បញ្ជាក់សំណើចិញ្ចឹម",
  "please enter your phone number.": "សូមបញ្ចូលលេខទូរស័ព្ទរបស់អ្នក។",
  "please tell us about your household.": "សូមប្រាប់យើងអំពីគ្រួសាររបស់អ្នក។",
  "this pet is no longer available to adopt.": "សត្វនេះលែងមានសម្រាប់ចិញ្ចឹមទៀតហើយ។",
  "your request could not be saved to this browser. please try again.": "មិនអាចរក្សាទុកសំណើនៅក្នុងកម្មវិធីរុករកនេះបានទេ។ សូមសាកល្បងម្តងទៀត។",
  "your request was saved on this browser and added to the pet dashboard. it was not sent to a server.": "សំណើរបស់អ្នកត្រូវបានរក្សាទុកក្នុងកម្មវិធីរុករកនេះ និងបន្ថែមទៅផ្ទាំងគ្រប់គ្រងសត្វ។ វាមិនត្រូវបានផ្ញើទៅម៉ាស៊ីនមេទេ។",
  "update": "ធ្វើបច្ចុប្បន្នភាព",
  "update adoption record": "ធ្វើបច្ចុប្បន្នភាពកំណត់ត្រាការចិញ្ចឹម",
  "we understand that plans can change. please share a reason so the rescue team has context.": "យើងយល់ថាផែនការអាចផ្លាស់ប្តូរ។ សូមប្រាប់មូលហេតុ ដើម្បីឱ្យក្រុមសង្គ្រោះយល់ពីស្ថានភាព។",
  "reason for return": "មូលហេតុនៃការប្រគល់ត្រឡប់",
  "submit return": "ដាក់ស្នើការប្រគល់ត្រឡប់",
  "please share a return reason.": "សូមប្រាប់មូលហេតុនៃការប្រគល់ត្រឡប់។",
  "this pet is not currently adopted by your account.": "គណនីរបស់អ្នកមិនបានចិញ្ចឹមសត្វនេះទេ។",

  "about": "អំពី",
  "health": "សុខភាព",
  "species": "ប្រភេទសត្វ",
  "size": "ទំហំ",
  "gender": "ភេទ",
  "male": "ប្រុស",
  "female": "ស្រី",
  "unknown": "មិនស្គាល់",
  "meet this pet": "ជួបសត្វនេះ",
  "ready to find a home": "កំពុងស្វែងរកផ្ទះ",
  "happily adopted": "បានរកឃើញផ្ទះហើយ",
  "a little about": "បន្តិចអំពី",
  "back to the pets": "ត្រឡប់ទៅបញ្ជីសត្វ",
  "oh, nose": "អូ៎!",
  "we can't find that friend.": "យើងរកមិនឃើញមិត្តនោះទេ។",
  "they may have found their forever home already.": "ប្រហែលជាពួកគេបានរកឃើញផ្ទះអចិន្ត្រៃយ៍រួចហើយ។",
  "already adopted": "បានចិញ្ចឹមរួចហើយ",
  "adopt this pet": "ចិញ្ចឹមសត្វនេះ",
  "save to favorites": "រក្សាទុកក្នុងចំណូលចិត្ត",
  "remove from favorites": "លុបចេញពីចំណូលចិត្ត",
  "filter products": "ត្រងផលិតផល",
  "shopping cart": "កន្ត្រកទំនិញ",
  "close cart": "បិទកន្ត្រក",
  "decrease quantity": "បន្ថយចំនួន",
  "increase quantity": "បង្កើនចំនួន",
  "call the shop owner at 066416039": "ទូរស័ព្ទទៅម្ចាស់ហាងតាមលេខ 066416039",
  "message seller on telegram": "ផ្ញើសារទៅអ្នកលក់តាម Telegram",
  "select a doctor to message on telegram": "ជ្រើសរើសពេទ្យសត្វដើម្បីផ្ញើសារតាម Telegram",
  "choose a doctor on telegram": "ជ្រើសរើសពេទ្យសត្វនៅលើ Telegram",
  "filter pets by species": "ត្រងសត្វតាមប្រភេទ",
  "filter products": "ត្រងផលិតផល",
  "choose pet image": "ជ្រើសរើសរូបភាពសត្វ",
  "choose product image": "ជ្រើសរើសរូបភាពផលិតផល",
  "request picture": "រូបភាពភ្ជាប់សំណើ",
  "choose picture": "ជ្រើសរើសរូបភាព",
  "choose request picture (jpg, png or webp, up to 1 mb)": "ជ្រើសរើសរូបភាពសំណើ (JPG, PNG ឬ WEBP ទំហំមិនលើស ១ MB)",

  "shop activity": "សកម្មភាពហាង",
  "pet profile": "ប្រវត្តិរូបសត្វ",
  "shop inventory": "ស្តុកហាង",
  "add to shop": "បន្ថែមទៅហាង",
  "price": "តម្លៃ",
  "description": "ការពិពណ៌នា",
  "quantity": "ចំនួន",
  "current image saved": "បានរក្សាទុករូបភាពបច្ចុប្បន្ន",
  "choose a valid image file.": "សូមជ្រើសរើសឯកសាររូបភាពត្រឹមត្រូវ។",
  "the selected image could not be read.": "មិនអាចអានរូបភាពដែលបានជ្រើសរើសបានទេ។",
  "please complete every pet profile field.": "សូមបំពេញគ្រប់ប្រអប់ព័ត៌មានសត្វ។",
  "the pet profile could not be saved.": "មិនអាចរក្សាទុកប្រវត្តិរូបសត្វបានទេ។",
  "please complete every field and choose a product image.": "សូមបំពេញគ្រប់ប្រអប់ និងជ្រើសរើសរូបភាពផលិតផល។",
  "the image could not be read.": "មិនអាចអានរូបភាពបានទេ។",
  "the product could not be saved. check your browser storage and try again.": "មិនអាចរក្សាទុកផលិតផលបានទេ។ សូមពិនិត្យទំហំផ្ទុកក្នុងកម្មវិធីរុករក ហើយសាកល្បងម្តងទៀត។",
  "product added to the shop.": "បានបន្ថែមផលិតផលទៅហាង។",
  "pet profile saved.": "បានរក្សាទុកប្រវត្តិរូបសត្វ។",
  "could not save": "មិនអាចរក្សាទុកបានទេ",
  "choose a valid product image.": "សូមជ្រើសរើសរូបភាពផលិតផលត្រឹមត្រូវ។",
  "the selected image could not be read.": "មិនអាចអានរូបភាពដែលបានជ្រើសរើសបានទេ។",
  "your changes could not be saved in this browser. please check your available storage and try again.": "មិនអាចរក្សាទុកការផ្លាស់ប្តូរនៅក្នុងកម្មវិធីរុករកនេះបានទេ។ សូមពិនិត្យទំហំផ្ទុក ហើយសាកល្បងម្តងទៀត។",
  "delete": "លុប",
  "delete this pet from the pet listings?": "លុបសត្វនេះចេញពីបញ្ជីមែនទេ?",

  "a gentle start: bringing home a rescue dog": "ការចាប់ផ្តើមដោយទន់ភ្លន់៖ នាំឆ្កែដែលបានសង្គ្រោះមកផ្ទះ",
  "helping your new cat feel at home": "ជួយឆ្មាថ្មីឱ្យមានអារម្មណ៍ដូចនៅផ្ទះ",
  "small pets, thoughtful spaces": "សត្វតូចៗ និងកន្លែងសមរម្យ",
  "a happier, healthier bird at home": "ជួយបក្សីឱ្យមានសុភមង្គល និងសុខភាពល្អនៅផ្ទះ",
  "simple habits for a healthy pet": "ទម្លាប់សាមញ្ញសម្រាប់សត្វមានសុខភាពល្អ",
  "5 min read": "អាន ៥ នាទី",
  "4 min read": "អាន ៤ នាទី",
  "6 min read": "អាន ៦ នាទី",
  "3 min read": "អាន ៣ នាទី",
  "all pets": "សត្វទាំងអស់",
  "a happy dog enjoying the outdoors": "ឆ្កែរីករាយកំពុងលេងនៅខាងក្រៅ",
  "a dog receiving gentle care": "ឆ្កែកំពុងទទួលការថែទាំយ៉ាងទន់ភ្លន់",
  "a dog enjoying a walk outside": "ឆ្កែកំពុងរីករាយនឹងការដើរលេងនៅខាងក្រៅ",
  "a curious cat looking at you": "ឆ្មាចង់ដឹងចង់ឃើញកំពុងសម្លឹងមើលអ្នក",
  "a happy adopted dog": "ឆ្កែដែលបានចិញ្ចឹមរួចដោយរីករាយ",
  "a happy dog ready to meet you": "ឆ្កែរីករាយត្រៀមជួបអ្នក",
  "pawhome community clinic": "គ្លីនិកសហគមន៍ PawHome",
  "kind paws veterinary center": "មជ្ឈមណ្ឌលពេទ្យសត្វ Kind Paws",
  "little friends animal hospital": "មន្ទីរពេទ្យសត្វ Little Friends",
  "preventive vaccine schedules tailored to your pet and their stage of life.": "កាលវិភាគចាក់វ៉ាក់សាំងបង្ការដែលសមនឹងសត្វ និងដំណាក់កាលជីវិតរបស់វា។",
  "routine health checks, practical advice, and early support.": "ការពិនិត្យសុខភាពជាប្រចាំ ដំបូន្មានមានប្រយោជន៍ និងការគាំទ្រទាន់ពេល។",
  "coat, nail, and hygiene care delivered with patience.": "ការថែរក្សារោម ក្រចក និងអនាម័យដោយភាពអត់ធ្មត់។",
  "experienced veterinary teams for procedures and ongoing care.": "ក្រុមពេទ្យសត្វដែលមានបទពិសោធន៍សម្រាប់នីតិវិធី និងការថែទាំបន្ត។",
  "give your new friend a quiet first day, a predictable routine, and room to explore at their own pace. keep early introductions calm, reward the moments you want to encourage, and ask the rescue about the routine they already know.": "ផ្តល់ថ្ងៃដំបូងដ៏ស្ងប់ស្ងាត់ ទម្លាប់ដែលអាចទាយទុកជាមុន និងកន្លែងសម្រាប់ស្វែងយល់តាមល្បឿនរបស់ពួកគេ។ ធ្វើការណែនាំដំបូងដោយស្ងប់ស្ងាត់ ផ្តល់រង្វាន់ចំពោះអាកប្បកិរិយាល្អ និងសួរក្រុមសង្គ្រោះអំពីទម្លាប់ដែលពួកគេស្គាល់។",
  "start with a peaceful room with food, water, a litter tray, a scratching surface, and a hiding place. let your cat choose when to say hello, and build confidence with gentle play and a steady daily routine.": "ចាប់ផ្តើមដោយរៀបចំបន្ទប់ស្ងប់ស្ងាត់ មានអាហារ ទឹក ប្រអប់ខ្សាច់ កន្លែងកោស និងកន្លែងលាក់ខ្លួន។ ទុកឱ្យឆ្មាជ្រើសរើសពេលស្វាគមន៍ និងបង្កើនទំនុកចិត្តតាមរយៈការលេងទន់ភ្លន់ និងទម្លាប់ប្រចាំថ្ងៃ។",
  "rabbits need a roomy, safe indoor area, daily exercise, fresh hay, clean water, and gentle handling. a rabbit-savvy vet can help you plan preventive care and a healthy diet.": "ទន្សាយត្រូវការកន្លែងក្នុងផ្ទះធំទូលាយ និងមានសុវត្ថិភាព លំហាត់ប្រាណប្រចាំថ្ងៃ ស្មៅស្រស់ ទឹកស្អាត និងការចាប់កាន់ដោយទន់ភ្លន់។ ពេទ្យសត្វដែលមានជំនាញអាចជួយរៀបចំការថែទាំបង្ការ និងអាហារដែលមានសុខភាពល្អ។",
  "birds thrive with daily social time, a safe and appropriately sized habitat, enrichment, and a balanced species-appropriate diet. arrange regular checkups with an avian veterinarian.": "បក្សីមានសុខភាពល្អនៅពេលមានពេលទំនាក់ទំនងប្រចាំថ្ងៃ ជម្រកមានសុវត្ថិភាព និងសមនឹងទំហំ ការរំញោចសកម្មភាព និងអាហារមានតុល្យភាពសមនឹងប្រភេទ។ រៀបចំការពិនិត្យជាប្រចាំជាមួយពេទ្យសត្វបក្សី។",
  "fresh water, age-appropriate nutrition, enrichment, exercise, and routine veterinary visits support everyday wellbeing. contact a veterinarian when you notice a change in appetite, energy, or behavior.": "ទឹកស្អាត អាហារសមនឹងអាយុ សកម្មភាពបំប៉ន លំហាត់ប្រាណ និងការពិនិត្យពេទ្យសត្វជាប្រចាំ ជួយដល់សុខុមាលភាពប្រចាំថ្ងៃ។ ទាក់ទងពេទ្យសត្វនៅពេលអ្នកសង្កេតឃើញការប្រែប្រួលចំណង់អាហារ កម្លាំង ឬអាកប្បកិរិយា។",

  "please confirm": "សូមបញ្ជាក់",
  "ok": "យល់ព្រម",
  "cancel": "បោះបង់",
  "delete": "លុប",
  "approve": "អនុម័ត",
  "your adoption request was submitted and added to the pet dashboard.": "សំណើចិញ្ចឹមរបស់អ្នកត្រូវបានផ្ញើ និងបន្ថែមទៅផ្ទាំងគ្រប់គ្រងសត្វ។",
  "your demo adoption request was saved and added to the pet dashboard.": "សំណើចិញ្ចឹមសាកល្បងរបស់អ្នកត្រូវបានរក្សាទុក និងបន្ថែមទៅផ្ទាំងគ្រប់គ្រងសត្វ។",
  "your reservation request was sent successfully.": "សំណើណាត់ជួបរបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។",
  "request sent": "បានផ្ញើសំណើ",
  "your request was sent successfully. the pawhome admin will review it.": "សំណើរបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។ អ្នកគ្រប់គ្រង PawHome នឹងពិនិត្យវា។",
  "request sent successfully. the pawhome admin will review it.": "បានផ្ញើសំណើដោយជោគជ័យ។ អ្នកគ្រប់គ្រង PawHome នឹងពិនិត្យវា។",
  "please complete your name, email, and message.": "សូមបំពេញឈ្មោះ អ៊ីមែល និងសាររបស់អ្នក។",
  "please fill in every field.": "សូមបំពេញគ្រប់ប្រអប់។",
  "please fill in every field and choose an image.": "សូមបំពេញគ្រប់ប្រអប់ និងជ្រើសរើសរូបភាព។",
  "enter your email and password to log in.": "បញ្ចូលអ៊ីមែល និងពាក្យសម្ងាត់ដើម្បីចូលគណនី។",
  "logging in...": "កំពុងចូលគណនី...",
  "login failed.": "ការចូលគណនីបរាជ័យ។",
  "cannot connect to the server. check your credentials or try again.": "មិនអាចភ្ជាប់ទៅម៉ាស៊ីនមេបានទេ។ សូមពិនិត្យព័ត៌មានចូលគណនី ឬសាកល្បងម្តងទៀត។",
  "enter a valid email address.": "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលត្រឹមត្រូវ។",
  "choose a password with at least 8 characters.": "ជ្រើសរើសពាក្យសម្ងាត់ដែលមានយ៉ាងហោចណាស់ ៨ តួអក្សរ។",
  "those passwords don't match yet.": "ពាក្យសម្ងាត់ទាំងពីរមិនទាន់ដូចគ្នាទេ។",
  "creating your account...": "កំពុងបង្កើតគណនី...",
  "account created. please log in.": "បានបង្កើតគណនី។ សូមចូលគណនី។",
  "choose a jpg, png, or webp image.": "សូមជ្រើសរើសរូបភាព JPG, PNG ឬ WEBP។",
  "choose an image smaller than 1 mb.": "សូមជ្រើសរើសរូបភាពទំហំតូចជាង ១ MB។",
  "the selected image could not be read. please choose another.": "មិនអាចអានរូបភាពដែលបានជ្រើសរើសបានទេ។ សូមជ្រើសរើសរូបភាពផ្សេង។",
  "please complete your name, email, and message.": "សូមបំពេញឈ្មោះ អ៊ីមែល និងសាររបស់អ្នក។",
  "your request could not be saved. please try again.": "មិនអាចរក្សាទុកសំណើរបស់អ្នកបានទេ។ សូមសាកល្បងម្តងទៀត។",
  "your reservation request was sent successfully.": "សំណើណាត់ជួបរបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។",
  "request reservation": "ស្នើសុំការណាត់ជួប",
  "request sent": "បានផ្ញើសំណើ",
  "could not delete pet": "មិនអាចលុបសត្វបានទេ",
  "the pet could not be deleted.": "មិនអាចលុបសត្វបានទេ។",
  "could not save": "មិនអាចរក្សាទុកបានទេ",
  "your profile details have been updated.": "បានធ្វើបច្ចុប្បន្នភាពព័ត៌មានប្រវត្តិរូបរបស់អ្នក។",
  "your profile could not be updated.": "មិនអាចធ្វើបច្ចុប្បន្នភាពប្រវត្តិរូបរបស់អ្នកបានទេ។",
  "enter your name.": "សូមបញ្ចូលឈ្មោះរបស់អ្នក។",
  "please wait for your profile photo to finish loading.": "សូមរង់ចាំឱ្យរូបថតប្រវត្តិរូបរបស់អ្នកផ្ទុករួចសិន។",
  "account information could not be loaded. please refresh and try again.": "មិនអាចផ្ទុកព័ត៌មានគណនីបានទេ។ សូមធ្វើបច្ចុប្បន្នភាពទំព័រ ហើយសាកល្បងម្តងទៀត។",
  "your account could not be found. please log out and sign in again.": "រកមិនឃើញគណនីរបស់អ្នកទេ។ សូមចាកចេញ ហើយចូលគណនីម្តងទៀត។",
  "product could not be saved.": "មិនអាចរក្សាទុកផលិតផលបានទេ។",
  "complete every field and choose a product image.": "សូមបំពេញគ្រប់ប្រអប់ និងជ្រើសរើសរូបភាពផលិតផល។",
  "choose a valid product image.": "សូមជ្រើសរើសរូបភាពផលិតផលត្រឹមត្រូវ។",
  "the selected image could not be read. please choose another image.": "មិនអាចអានរូបភាពដែលបានជ្រើសរើសបានទេ។ សូមជ្រើសរើសរូបភាពផ្សេង។",
  "product added to the shop.": "បានបន្ថែមផលិតផលទៅហាង។",
  "your request was sent successfully.": "សំណើរបស់អ្នកត្រូវបានផ្ញើដោយជោគជ័យ។",
  "message sent successfully.": "បានផ្ញើសារដោយជោគជ័យ។",
  "order placed": "បានធ្វើការកម្មង់",
  "approve this service reservation request?": "អនុម័តសំណើកក់សេវានេះមែនទេ?",
  "service reservation": "ការណាត់ជួបសេវាកម្ម",
  "pending": "កំពុងរង់ចាំ",
  "approved": "បានអនុម័ត",
  "rejected": "បានបដិសេធ",
  "orders": "ការកម្មង់",
  "requests": "សំណើ",
  "records": "កំណត់ត្រា",
  "products": "ផលិតផល",
  "items": "មុខទំនិញ",
  "friends": "មិត្ត",
  "pets": "សត្វ",
  "to": "ដល់",
  "of": "ក្នុងចំណោម",

  "call": "ទូរស័ព្ទ",
  "message": "សារ",
  "instagram": "Instagram",
  "facebook": "Facebook",
  "find us online": "ស្វែងរកយើងតាមអ៊ីនធឺណិត",
  "project demo contact:": "ទំនាក់ទំនងគម្រោងសាកល្បង៖",
  "pawhome account coming soon": "គណនី PawHome នឹងមានក្នុងពេលឆាប់ៗនេះ",
  "© pawhome · student project demo · made for the love we give our pets.": "© PawHome · គម្រោងសាកល្បងរបស់សិស្ស · បង្កើតឡើងដោយក្តីស្រឡាញ់ចំពោះសត្វចិញ្ចឹម។",
  "facebook (pawhome page)": "Facebook (ទំព័រ PawHome)",
  "(pawhome account coming soon)": "(គណនី PawHome នឹងមានក្នុងពេលឆាប់ៗនេះ)",
  "mon-sat, 8:00 am-6:00 pm": "ចន្ទ-សៅរ៍ ម៉ោង ៨:០០ ព្រឹក-៦:០០ ល្ងាច",
  "mon-sun, 9:00 am-8:00 pm": "ចន្ទ-អាទិត្យ ម៉ោង ៩:០០ ព្រឹក-៨:០០ យប់",
  "mon-fri, 7:30 am-5:30 pm": "ចន្ទ-សុក្រ ម៉ោង ៧:៣០ ព្រឹក-៥:៣០ ល្ងាច",
  "close edit profile": "បិទការកែសម្រួលប្រវត្តិរូប",
  "choose profile photo": "ជ្រើសរើសរូបថតប្រវត្តិរូប",
  "close reservation form": "បិទទម្រង់ណាត់ជួប",
  "close adoption request": "បិទសំណើចិញ្ចឹម",
  "close return form": "បិទទម្រង់ប្រគល់ត្រឡប់",
  "activity details": "ព័ត៌មានលម្អិតសកម្មភាព",
  "pawhome": "PawHome"
};

function normalizeText(value) {
  return String(value || "")
    .replace(/\u00a0/g, " ")
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function translateValue(value, language) {
  if (language !== "km") return value;
  var key = normalizeText(value);
  if (KHMER[key]) return KHMER[key];

  var match = key.match(/^showing (\d+) of (\d+) friends$/);
  if (match) return "កំពុងបង្ហាញមិត្ត " + match[1] + " ក្នុងចំណោម " + match[2] + " នាក់";

  match = key.match(/^(dogs|cats|rabbits|birds|all pets) · (\d+) min read$/);
  if (match) {
    var categoryNames = {
      dogs: "ឆ្កែ",
      cats: "ឆ្មា",
      rabbits: "ទន្សាយ",
      birds: "បក្សី",
      "all pets": "សត្វទាំងអស់"
    };
    return categoryNames[match[1]] + " · អាន " + match[2] + " នាទី";
  }

  match = key.match(/^book (vaccinations|wellness checkups|gentle grooming|surgery & treatment)$/);
  if (match) {
    var serviceNames = {
      vaccinations: "ការចាក់វ៉ាក់សាំង",
      "wellness checkups": "ការពិនិត្យសុខភាព",
      "gentle grooming": "ការថែរក្សារោមដោយទន់ភ្លន់",
      "surgery & treatment": "ការវះកាត់ និងព្យាបាល"
    };
    return "កក់៖ " + serviceNames[match[1]];
  }

  match = key.match(/^(\d+) (orders?|requests?|records?|pets?|products?|items?)$/);
  if (match) {
    var labels = {
      order: "ការកម្មង់",
      request: "សំណើ",
      record: "កំណត់ត្រា",
      pet: "សត្វ",
      product: "ផលិតផល",
      item: "មុខទំនិញ"
    };
    var singular = match[2].replace(/s$/, "");
    return match[1] + " " + labels[singular];
  }

  match = key.match(/^hello, (.+)\.$/);
  if (match) return "សួស្តី " + value.match(/^hello, (.+)\.$/i)[1] + "។";
  match = key.match(/^admin: (.+)$/);
  if (match) return "អ្នកគ្រប់គ្រង៖ " + value.match(/^admin: (.+)$/i)[1];
  match = key.match(/^user: (.+)$/);
  if (match) return "អ្នកប្រើប្រាស់៖ " + value.match(/^user: (.+)$/i)[1];
  match = key.match(/^password for both: (.+)$/);
  if (match) return "ពាក្យសម្ងាត់សម្រាប់ទាំងពីរ៖ " + value.match(/^password for both: (.+)$/i)[1];
  match = key.match(/^meet (.+)$/);
  if (match) return "ជួបជាមួយ " + value.match(/^meet (.+)$/i)[1];
  match = key.match(/^edit (.+)\.$/);
  if (match) return "កែសម្រួល " + value.match(/^edit (.+)\.$/i)[1] + "។";
  match = key.match(/^who will be part of (.+)'s family\?$/);
  if (match) return "តើនរណាខ្លះនឹងក្លាយជាសមាជិកគ្រួសាររបស់ " + value.match(/^who will be part of (.+)['’]s family\?$/i)[1] + " ?";
  match = key.match(/^remove (.+) from favorites$/);
  if (match) return "លុប " + value.match(/^remove (.+) from favorites$/i)[1] + " ចេញពីចំណូលចិត្ត";
  match = key.match(/^save (.+) to favorites$/);
  if (match) return "រក្សាទុក " + value.match(/^save (.+) to favorites$/i)[1] + " ក្នុងចំណូលចិត្ត";
  return value;
}

function translateTextNode(node, language) {
  var value = node.nodeValue;
  var previousTranslation = lastTranslatedText.get(node);
  var source = originalText.get(node);
  if (source === undefined || value !== previousTranslation) {
    source = value;
    originalText.set(node, source);
  }
  var translated = translateValue(source, language);
  lastTranslatedText.set(node, translated);
  if (value !== translated) node.nodeValue = translated;
}

function translateAttribute(element, attributeName, language) {
  var value = element.getAttribute(attributeName);
  if (value === null) return;
  var sources = originalAttributes.get(element);
  var previous = lastTranslatedAttributes.get(element);
  if (!sources) {
    sources = Object.create(null);
    originalAttributes.set(element, sources);
  }
  if (!previous) {
    previous = Object.create(null);
    lastTranslatedAttributes.set(element, previous);
  }
  if (sources[attributeName] === undefined || value !== previous[attributeName]) {
    sources[attributeName] = value;
  }
  var translated = translateValue(sources[attributeName], language);
  previous[attributeName] = translated;
  if (value !== translated) element.setAttribute(attributeName, translated);
}

function translateSubtree(root, language) {
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root, language);
    return;
  }
  if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
  if (root.nodeType === Node.ELEMENT_NODE && root.matches("script, style")) return;

  var elements = root.nodeType === Node.ELEMENT_NODE ? [root] : [];
  if (root.querySelectorAll) elements = elements.concat(Array.prototype.slice.call(root.querySelectorAll("*")));
  elements.forEach(function (element) {
    if (element.matches("script, style")) return;
    ATTRIBUTE_NAMES.forEach(function (attributeName) {
      translateAttribute(element, attributeName, language);
    });
  });

  var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    if (!walker.currentNode.parentElement || !walker.currentNode.parentElement.closest("script, style")) {
      translateTextNode(walker.currentNode, language);
    }
  }
}

function readLanguage() {
  try {
    return localStorage.getItem(LANGUAGE_KEY) === "km" ? "km" : "en";
  } catch (error) {
    console.error("Could not read the PawHome language preference.", error);
    return "en";
  }
}

function applyLanguage(language) {
  var selectedLanguage = language === "km" ? "km" : "en";
  document.documentElement.lang = selectedLanguage;
  translateSubtree(document.documentElement, selectedLanguage);
  var picker = document.getElementById("site-language");
  if (picker) picker.value = selectedLanguage;
  try {
    localStorage.setItem(LANGUAGE_KEY, selectedLanguage);
  } catch (error) {
    console.error("Could not save the PawHome language preference.", error);
  }
}

export function initializeLanguage() {
  var language = readLanguage();
  applyLanguage(language);

  var picker = document.getElementById("site-language");
  if (picker) {
    picker.addEventListener("change", function () {
      applyLanguage(picker.value);
    });
  }

  var observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.type === "characterData") {
        translateTextNode(mutation.target, readLanguage());
      } else if (mutation.type === "attributes") {
        translateAttribute(mutation.target, mutation.attributeName, readLanguage());
      } else {
        Array.prototype.forEach.call(mutation.addedNodes, function (node) {
          translateSubtree(node, readLanguage());
        });
      }
    });
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRIBUTE_NAMES
  });
}

// Local examples, reviewed exceptions and municipal quick matches. See README for review steps.
export const reviewed = '2026-12-21';
const toronto = 'https://www.toronto.ca/services-payments/recycling-organics-garbage/';
export const sources = {
  blue:['Circular Materials', 'https://www.circularmaterials.ca/resident-communities/toronto/'],
  green:['City organics guide', toronto+'houses/what-goes-in-my-green-bin/'],
  grey:['City garbage guide', toronto+'houses/what-goes-in-my-garbage-bin/'],
  hazard:['City hazardous waste',toronto+'household-hazardous-waste/'],
  electronic:['City electronics guide',toronto+'electronic-waste/'],
  wizard:['Toronto Waste Wizard',toronto+'waste-wizard/'],
  flats:['Toronto building services',toronto+'apartments-condos-co-ops/waste-collection-program-for-apartments-condos-co-ops/'],
  private:['City collection options',toronto+'apartments-condos-co-ops/opt-in-or-out-of-city-collection-services/'],
  depot:['Compare Toronto depots','https://coolcode.ca/depotfinder/?example=toronto-electronics#overlap']
};
export const examples = {
  cafe:{label:'Coffee run', list:'Paper coffee cup, plastic lid, cardboard sleeve, napkin, leftover muffin'},
  pizza:{label:'Pizza night', list:'Pizza box, pizza crust, napkin, pop can, chip bag'},
  drawer:{label:'Junk drawer', list:'AA batteries, old phone, leftover paint, toothbrush, dental floss'},
  flat:{label:'Takeout for two', list:'Black plastic container, rice, chopsticks, sauce packet, paper bag'},
  reset:{label:'New list',list:''}
};
export const binNames = {blue:'Blue Bin', green:'Green Bin', grey:'Garbage', hazard:'Hazardous waste',
 electronic:'Electronics', other:'Special instructions', large:'Oversized item', metal:'Metal collection',
 depot:'Drop-off depot', yard:'Yard waste', tree:'Tree collection', check:'Check first'};
export const streams = {
  blue:'Clean, dry and loose. Exclude alcohol containers. Check the provider’s directions for lids and liners.',
  green:'Separate food from all wrappers and packaging.',
  grey:'Check any removal and wrapping instructions in Waste Wizard.',
  hazard:'Keep separate from all bins. Read the City’s instructions for this exact item before transport.',
  electronic:'Use the electronics program. Check collection or drop-off with the City.'
};
// Short code, shown name, stream, preparation, alternative terms, optional second authority.
export const rules = [
 ['cup','Paper coffee cup','blue','Empty it, remove the lid and slip off the sleeve. Only use this choice for an ordinary disposable beverage cup.','disposable paper coffee cup|paper drink cup|paper hot cup|paper beverage cup|gobelet en papier|纸咖啡杯|vaso de papel'],
 ['lid','Plastic coffee cup lid','blue','Detach from the paper cup. Empty and dry the lid. Black plastic lids are listed too.','plastic lid|plastic lids|coffee cup lid|plastic coffee cup lid|black plastic lid|plastic cup lid|black lid|couvercle en plastique|塑料杯盖|tapa de plástico','wizard'],
 ['sleeve','Cardboard sleeve','blue','Take the dry sleeve off the cup and flatten it.','coffee sleeve|cup sleeve|cardboard sleeves|coffee cup sleeve|sleeve|paper coffee cup sleeves|paper coffee cup sleeve|manchon en carton|杯套|manga de cartón','wizard'],
 ['compost','Compostable packaging','grey','Toronto excludes compostable or biodegradable cups, packaging and cutlery from organics. A manufacturer take-back may be available.','compostable coffee cups|compostable coffee cup|compostable cups|compostable cup|biodegradable coffee cup|compostable paper coffee cups|biodegradable packaging|compostable container|compostable food container|compostable lid|compostable fork|compostable cutlery|compostable plastic|compostable plastic cup|compostable plate|pla cup|gobelet compostable|可堆肥杯'],
 ['foam','Foam packaging','blue','Remove food, wrap and pads. Empty and dry this packaging before recycling.','foam container|styrofoam tray|styrofoam cup|foam cup|foam plate|styrofoam takeout container|foam meat tray'],
 ['tub','Plastic food container','blue','Scrape food into organics. Rinse and dry the packaging, then put the lid back on. Black plastic counts.','plastic takeout container|black takeout container|black plastic tray|plastic container|black plastic container|plastic tub|plastic food container|boîte en plastique|塑料餐盒|envase de plástico'],
 ['plasticcup','Plastic beverage cup','blue','Empty, rinse and dry. Remove a straw and check it separately.','plastic cup|clear plastic cup|plastic drink cup'],
 ['porcelain','Ceramic mug','grey','Offer it for reuse if intact. For broken pieces check the City’s wrapping instructions first.','broken mug|coffee mug|tea mug|mug|ceramic cup|broken cup|taza'],
 ['napkin','Paper napkin','green','Food stains are fine. For cleaning chemicals, choose the cleaning option instead.','napkin|napkins|paper towel|used napkin|paper napkins|tissue|paper towels|facial tissue|serviette en papier|纸巾|servilleta'],
 ['chem','Paper used with cleaner','grey','Keep paper soiled with household cleaners out of organics. Check hazardous products separately.','cleaning wipe|chemical wipe|cleaner soaked napkin|napkin with cleaner|cleaning wipes|chemical soaked paper towel','green'],
 ['food','Food scraps','green','Remove wrappers, stickers and containers. Include scraps, crusts, peels and bones.','food|leftovers|leftover muffin|pizza crust|banana peel|banana skin|apple core|food waste|muffin|stale bread|table scraps|rice|leftover rice|leftover pizza|eggshell|bones|orange peel|restes|restes de nourriture|剩饭|果皮|sobras|cáscara de plátano'],
 ['coffee','Coffee grounds','green','Tip out the grounds. A paper coffee filter can go here too.','used coffee grounds|grounds|coffee filter|marc de café|咖啡渣'],
 ['dirty','Food-soiled pizza box','green','Remove the plastic table or clips. Tear off any clean cardboard sections for recycling.','greasy pizza box|soiled pizza box|dirty pizza box|pizza boxes (food-soiled)|greasy cardboard pizza box|boîte à pizza grasse','wizard'],
 ['clean','Clean pizza box','blue','Separate any greasy sections. Flatten the dry cardboard.','pizza boxes (unsoiled)|clean cardboard pizza box|clean pizza box lid|boîte à pizza propre','wizard'],
 ['bag','Clean paper bag','blue','Take out any food. Remove rope handles before recycling.','brown bag|paper shopping bag|dry paper bag|sac en papier propre'],
 ['grease','Greasy plain paper','green','Only unlined, unwaxed paper soiled by food belongs here. Remove handles and packaging.','greasy paper bag|dirty paper bag|soiled paper bag|food soiled paper bag|food soiled paper plate|unlined soiled takeout box'],
 ['box','Clean cardboard','blue','Flatten clean shipping cartons or boxboard and keep them dry.','cardboard box|cereal box|tissue box|corrugated cardboard|cardboard|boîte de carton|纸箱|cartón'],
 ['chop','Wooden chopsticks','grey','Keep these out of organics, even when they are wooden.','chopsticks|stir stick|wooden stir stick|popsicle stick|toothpick|筷子','green'],
 ['floss','Dental floss','grey','Bag with residual household waste.','used floss|floss'],
 ['brush','Manual toothbrush','grey','Check rechargeable toothbrushes separately.','toothbrush|toothbrushes (manual)|manual toothbrushes','wizard'],
 ['can','Non-alcoholic drink can','blue','Empty and rinse the non-alcoholic beverage can.','pop can|soda can|aluminum pop can|juice can|canette de soda|汽水罐'],
 ['glass','Glass food jar or non-alcoholic bottle','blue','Empty, rinse and take the lid off. Recycle a metal lid separately.','glass jar|glass food jar|non alcoholic glass bottle|sauce jar|jam jar|salsa jar|bocal en verre|玻璃罐'],
 ['tin','Food tin or metal lid','blue','Empty and rinse tins and cans.','food can|soup can|tuna can|salmon can|tin can|coffee tin|biscuit tin|metal lid'],
 ['snack','Flexible food packaging','blue','Empty all crumbs and residue from the wrapper, pouch or bag.','chip bag|chips bag|cereal liner|snack wrapper|chocolate bar wrapper|coffee bag|bread bag|snack bag|pouch|coffee bag (any material)|deli pouch'],
 ['sauce','Single-serve condiment packet','blue','Empty the packet and remove any sauce or food residue first.','sauce packet|sauce packets|ketchup packet|soy sauce packet|mustard packet|condiment packet','wizard'],
 ['wrap','Bubble wrap','blue','Keep clean and loose. Separate it from cardboard.','bubblewrap|papier bulle'],
 ['carton','Milk or juice carton','blue','Empty and rinse. Keep the cap on.','juice carton|milk carton|juice box|carton de lait|牛奶盒'],
 ['yogurt','Yogurt tub','blue','Empty, rinse, dry and put the plastic lid back on.','yoghurt container|yogurt container|yogurt cup|yogurt pot|yoghurt tub|pot de yogourt'],
 ['bottle','Plastic drink bottle','blue','Empty your non-alcoholic drink bottle, rinse, dry and replace the cap.','plastic water bottle|pop bottle|plastic beverage bottle|bouteille en plastique|塑料瓶|botella de plástico'],
 ['foil','Aluminum foil','blue','Remove all food first. Ball the clean foil together.','foil|tinfoil|tin foil|aluminium foil|papier aluminium'],
 ['liner','Meat tray pad','grey','Separate the absorbent pad from the tray.','absorbent pad|meat pad|meat tray absorbent pad','green'],
 ['film','Kitchen cling wrap','grey','This is household food wrap. Check commercial packaging separately.','plastic food wrap|cling film|cling wrap|saran wrap','green'],
 ['battery','Household batteries','hazard','Keep out of bins. Check battery type and follow the City’s preparation instructions before bringing them in.','battery|batteries|aa battery|aa batteries|aaa batteries|button cell|household battery|piles|pile|电池|pilas|baterías'],
 ['paint','Leftover paint','hazard','Check paint type and the depot’s handling instructions before travel.','paint|latex paint|leftover latex paint|oil paint|spray paint|peinture|油漆'],
 ['phone','Mobile phone','electronic','Clear personal data before handing it over. Check electronics hours separately.','cellphone|phone|old phone|old phones|iphone|old iphone|cell phone|smartphone|téléphone|手机|celular'],
 ['laptop','Computer','electronic','Clear your files before drop-off or donation.','laptop|old laptop|desktop computer|ordinateur|电脑'],
 ['tv','Television','electronic','Check service options for the size of the set.','tv|flat screen tv|old tv|téléviseur|电视'],
 ['deposit','Alcohol container','check','Check the provincial deposit return options. Excluded from residential recycling.','beer bottle|wine bottle|liquor bottle|beer can|alcohol bottle|wine bottles|beer bottles|beer cans|wine carton|liquor bottles','blue'],
 ['pod','Coffee pod','check','The municipal feed and compostable-item guidance differ. Check the exact material with Circular Materials and the City. Do not put the pod in organics.','coffee pods|coffee pods/capsules/discs (any material)|k cup|k cups|compostable coffee pods|compostable coffee pod|coffee capsule|Keurig coffee pods (K-cup pods)|Tassimo coffee pods (T-Discs)','grey']
];
// Ambiguous terms go to a question. There is no default material.
export const questions = [
 ['What kind of cup?', 'cup|coffee cup|coffee cups|tea cup|takeout cup|takeaway cup|disposable cup|paper cup|disposable coffee cup|hot cup|gobelet|tasse|vaso|杯子','cup plasticcup foam compost porcelain'],
 ['What kind of lid?', 'lid|cup lid|coffee lid|couvercle|tapa|杯盖','lid compost tin'],
 ['Which sections are greasy?', 'pizza box|pizza boxes|cardboard pizza box|boîte à pizza|盒子披萨|披萨盒|caja de pizza','clean dirty split'],
 ['Which kind of container?', 'container|takeout container|take out box|takeout box|takeout tray|take out container|food container|clamshell|tray','tub foam grease compost'],
 ['Was this plain paper used with food or cleaners?', 'used paper towel|dirty napkin|used paper napkin|soiled napkin|dirty paper towel','napkin chem'],
 ['Is the bag clean or food-soiled?', 'paper bag|sac en papier|纸袋|bolsa de papel','bag grease'],
 ['What does the label describe?', 'compostable|biodegradable|compostable item|compostable product|compostable bag','compost pod'],
 ['What kind of bottle?', 'bottle|water bottle|plastic bottle|bouteille|瓶子','bottle glass deposit'],
 ['What kind of packaging?', 'bag|wrapper|plastic bag|plastic wrap','bag grease snack film'],
 ['Which parts are on the table?', 'coffee|takeout coffee|coffee order|coffee run|coffee to go|café à emporter|外带咖啡','set cup lid sleeve coffee']
];
export const bundles = {set:['Cup + lid + sleeve','cup lid sleeve'],split:['Clean lid + greasy base','clean dirty']};

// Use a City ID only for these specific synonyms. Broader labels can cover several City records.
export const itemAliases = {
  A0044:'plastic takeout container|塑料餐盒',
  A0050:'plastic cup lid|plastic coffee cup lid|塑料杯盖',
  A0084:'glass jar|glass food jar|bocal en verre|玻璃罐',
  A0109:'milk carton|carton de lait|牛奶盒',
  A0125:'clean paper bag|sac en papier propre',
  A0138:'clean pizza box|boîte à pizza propre',
  A0150:'plastic cup|plastic beverage cup',
  A0203:'plastic drink bottle|plastic beverage bottle|plastic water bottle',
  A0301:'yogurt tub|yoghurt tub|pot de yogourt',
  A0483:'smartphone|iphone|old iphone',
  A0486:'computer|desktop computer|ordinateur|电脑',
  A0510:'laptop|old laptop',
  A0532:'mobile phone|cell phone|old phone|phone|téléphone|手机|celular',
  A0535:'television|tv|old tv|téléviseur|电视',
  A0605:'aluminum foil|aluminium foil|papier aluminium',
  A0639:'bubble wrap|bubblewrap|papier bulle',
  A0666:'wooden chopsticks|chopsticks|筷子',
  A0683:'black plastic lid',
  A0703:'dental floss|used floss',
  A0870:'paper coffee cup|disposable paper coffee cup|纸咖啡杯',
  A1007:'manual toothbrush|manual toothbrushes',
  A1344:'coffee grounds|used coffee grounds|marc de café|咖啡渣',
  A1386:'food waste|food scraps|restes de nourriture|剩饭|sobras',
  A1392:'banana peel|orange peel|cáscara de plátano|果皮',
  A1439:'coffee filter',
  A1443:'paper napkin|paper napkins|serviette en papier|servilleta',
  A1447:'paper towel|paper towels',
  A1461:'greasy pizza box|food-soiled pizza box|boîte à pizza grasse',
  A1522:'aa batteries|aa battery',
  A1523:'aaa batteries',
  A1662:'leftover paint|paint|peinture|油漆',
  A2147:'compostable plastic cup'
};

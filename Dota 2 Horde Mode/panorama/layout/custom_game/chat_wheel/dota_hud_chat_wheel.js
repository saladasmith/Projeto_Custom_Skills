//Credits to Arcadia Redux for the base

var heronames = new Array(
    new Array("Abaddon","Alchemist","Ancient Apparition","Anti-Mage","Arc Warden","Axe","Bane","Batrider","Beastmaster"),
    new Array("Bloodseeker","Bounty Hunter","Brewmaster","Bristleback","Broodmother","Centaur Warrunner","Chaos Knight","Chen","Clinkz"),
    new Array("Clockwerk","Crystal Maiden","Dark Seer","Dark Willow","Dawnbreaker","Dazzle","Death Prophet","Disruptor","Doom"),
    new Array("Dragon Knight","Drow Ranger","Earth Spirit","Earthshaker","Elder Titan","Ember Spirit","Enchantress","Enigma","Faceless Void"),
    new Array("Grimstroke","Gyrocopter","Hoodwink","Huskar","Invoker","Io","Jakiro","Juggernaut","Keeper of the Light"),
    new Array("Kunkka","Legion Commander","Leshrac","Lich","Lifestealer","Lina","Lion","Lone Druid","Luna"),
    new Array("Lycan","Magnus","Marci","Mars","Medusa","Meepo","Mirana","Monkey King","Morphling"),
    new Array("Naga Siren","Nature's Prophet","Necrophos","Night Stalker","Nyx Assassin","Ogre Magi","Omniknight","Oracle", "Outworld Devourer"),
    new Array("Pangolier","Phantom Assassin","Phantom Lancer","Phoenix","Primal Beast","Puck","Pudge","Pugna","Queen of Pain"),
    new Array("Razor","Riki","Rubick","Sand King","Shadow Demon","Shadow Fiend","Shadow Shaman","Silencer","Skywrath Mage"),
    new Array("Slardar","Slark","Snapfire","Sniper","Spectre","Spirit Breaker","Storm Spirit","Sven","Techies"),
    new Array("Templar Assassin","Terrorblade","Tidehunter","Timbersaw","Tinker","Tiny","Treant Protector","Troll Warlord","Tusk"),
    new Array("Underlord","Undying","Ursa","Vengeful Spirit","Venomancer","Viper","Visage","Void Spirit","Warlock"),
    new Array("Weaver","Winter Wyvern","Windranger","Witch Doctor","Wraith King","Zeus","","","")
); // others heroes tab isnt updated anymore since its not used
var heronames2 = new Array(
    "abaddon",
    "alchemist",
    "ancient_apparition",
    "antimage",
    "arc_warden",
    "axe",
    "bane",
    "batrider",
    "beastmaster",
    "bloodseeker",
    "bounty_hunter",
    "brewmaster",
    "bristleback",
    "broodmother",
    "centaur",
    "chaos_knight",
    "chen",
    "clinkz",
    "rattletrap",
    "crystal_maiden",
    "dark_seer",
    "dark_willow",
    "dawnbreaker",
    "dazzle",
    "death_prophet",
    "disruptor",
    "doom_bringer",
    "dragon_knight",
    "drow_ranger",
    "earth_spirit",
    "earthshaker",
    "elder_titan",
    "ember_spirit",
    "enchantress",
    "enigma",
    "faceless_void",
    "grimstroke",
    "gyrocopter",
    "hoodwink",
    "huskar",
    "invoker",
    "wisp",
    "jakiro",
    "juggernaut",
    "keeper_of_the_light",
    "kez",
    "kunkka",
    "largo",
    "legion_commander",
    "leshrac",
    "lich",
    "life_stealer",
    "lina",
    "lion",
    "lone_druid",
    "luna",
    "lycan",
    "magnataur",
    "marci",
    "mars",
    "medusa",
    "meepo",
    "mirana",
    "monkey_king",
    "morphling",
    "muerta",
    "naga_siren",
    "furion",
    "necrolyte",
    "night_stalker",
    "nyx_assassin",
    "ogre_magi",
    "omniknight",
    "oracle",
    "obsidian_destroyer",
    "pangolier",
    "phantom_assassin",
    "phantom_lancer",
    "phoenix",
    "primal_beast",
    "puck",
    "pudge",
    "pugna",
    "queenofpain",
    "razor",
    "riki",
    "ringmaster",
    "rubick",
    "sand_king",
    "shadow_demon",
    "nevermore",
    "shadow_shaman",
    "silencer",
    "skywrath_mage",
    "slardar",
    "slark",
    "snapfire",
    "sniper",
    "spectre",
    "spirit_breaker",
    "storm_spirit",
    "sven",
    "techies",
    "templar_assassin",
    "terrorblade",
    "tidehunter",
    "shredder",
    "tinker",
    "tiny",
    "treant",
    "troll_warlord",
    "tusk",
    "abyssal_underlord",
    "undying",
    "ursa",
    "vengefulspirit",
    "venomancer" ,
    "viper",
    "visage",
    "void_spirit",
    "warlock",
    "weaver",
    "windrunner",
    "winter_wyvern",
    "witch_doctor",
    "skeleton_king",
    "zuus"
);

var mesarrs = new Array(
    "_laugh",
    "_thank",
    "_deny",
    "_1",
    "_2",
    "_3",
    "_4",
    "_5",
    "_6"
);

var favorites = new Array();
var herostartnum = 192;
var nowrings = 29;
var herostartrings = nowrings + heronames.length + 1;
var sHeroName = Players.GetPlayerSelectedHero(Game.GetLocalPlayerID());
let bIsFreeUse = false

if (sHeroName == "npc_dota_hero_ceres") sHeroName = "npc_dota_hero_muerta";
if (sHeroName == "npc_dota_hero_accursed_demon") sHeroName = "npc_dota_hero_juggernaut";
if (sHeroName == "npc_dota_hero_merlin") sHeroName = "npc_dota_hero_lina";
if (sHeroName == "npc_dota_hero_undead_bandit") sHeroName = "npc_dota_hero_night_stalker";

var rings = new Array(
    new Array(//0 start
        new Array("#"+sHeroName,"#announcers","#favourites","#dota_chatwheel_header_ddb_heroes","#dotaplus","#dotaplus2","#dotaplus3","#diretide2020","#otherevents"),
        new Array(false,false,false,false,false,false,false,false,false),
        new Array(1,2,20,21,23,24,25,26,27)
    ),
    new Array(//1 hero
        new Array("#dota_chatwheel_label_"+sHeroName.substring(14)+"_laugh","#dota_chatwheel_label_"+sHeroName.substring(14)+"_thank","#dota_chatwheel_label_"+sHeroName.substring(14)+"_deny","#dota_chatwheel_label_"+sHeroName.substring(14)+"_1","#dota_chatwheel_label_"+sHeroName.substring(14)+"_2","#dota_chatwheel_label_"+sHeroName.substring(14)+"_3","#dota_chatwheel_label_"+sHeroName.substring(14)+"_4","#dota_chatwheel_label_"+sHeroName.substring(14)+"_5","#dota_chatwheel_label_"+sHeroName.substring(14)+"_6"),
        new Array(true,true,true,true,true,true,true,true,true),
        new Array(herostartnum-9,herostartnum-8,herostartnum-7,herostartnum-6,herostartnum-5,herostartnum-4,herostartnum-3,herostartnum-2,herostartnum-1)
    ),
     new Array(//2 announcers
        new Array("#englishannouncer","#chineseannouncer","#russianannouncer","#aghanim","","","#diretideannouncer","#koreancaster","#epiccaster"),
        new Array(false,false,false,false,false,false,false,false,false),
        new Array(3,7,11,15,0,0,16,17,18)
    ),
    new Array(//3 englishannouncer
        new Array("#englishannouncer2","#dota_chatwheel_label_Avo_voice","#dota_chatwheel_label_Ephey_voice","#dota_chatwheel_label_Purge_voice","#dota_chatwheel_label_Siractionslacks_voice","#dota_chatwheel_label_Fogged_voice","#dota_chatwheel_label_hotbid_voice","#dota_chatwheel_label_Pimpmuckl/JJ_voice","#dota_chatwheel_label_sumichu_voice"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(4,1,2,3,4,5,6,7,8)
    ),

    new Array(//4 englishannouncer2
        new Array("#englishannouncer3","#holy_moly","#oh_my_god_what_oh_oh","#coming_through_with_the_woooo","#what_the_f_just_happened","#see_you_later_nerds","#nothing_that_can_stop_this_man","#absolutely_perfect","#lets_play"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(5,9,10,11,12,13,14,15,16)
    ),
    new Array(//5 englishannouncer3
        new Array("#englishannouncer4","#looking_spicy","#no_chill","#ding_ding_ding","#youre_a_hero","#playing_to_win","#that_was_questionable","#what_just_happened","#oh_my_lord"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(6,17,18,19,20,21,22,23,24)
    ),
    new Array(//6 englishannouncer4
        new Array("#patience","#wow","#all_dead","#brutal","#disastah","","","",""),
        new Array(true,true,true,true,true,false,false,false,false),
        new Array(25,26,27,28,29,0,0,0,0)
    ),
    new Array(//7 chineseannouncer
        new Array("#chineseannouncer2","#dota_chatwheel_label_ams_voice","#dota_chatwheel_label_dove_voice","#dota_chatwheel_label_lavenderaa_voice","#dota_chatwheel_label_sansheng_voice","#dota_chatwheel_label_sdn_voice","#dota_chatwheel_label_pepper_voice","#dota_chatwheel_label_wind_voice","#dota_chatwheel_label_yuno_voice"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(8,30,31,32,33,34,35,36,37)
    ),
    new Array(//8 chineseannouncer2
        new Array("#chineseannouncer3","#wo_shi_yi","#ni_xing_ni","#hui_tian_mie","#lai_ni_da","#tiao_zou_le","#ay_ay_ay_cn","#gan_ma_ne_xiong_di","#bai_tuo_shei_qu"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(9,38,39,40,41,42,43,44,45)
    ),
    new Array(//9 chineseannouncer3
        new Array("#chineseannouncer4","#piao_liang","#lian_dou_xiu_wai_la","#zai_jian_le_bao_bei","#liu_liu_liu","#gao_fu_shuai","#hu_lu_wa","#ni_qi_bu_qi","#duiyou_ne"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(10,46,47,48,49,50,51,52,53)
    ),
     new Array(//10 chineseannouncer4
        new Array("#wan_bu_liao_la","#po_liang_lu","#tian_huo","#jia_you","#zou_hao_bu_song","","","",""),
        new Array(true,true,true,true,true,false,false,false,false),
        new Array(54,55,56,57,58,0,0,0,0)
    ),
    new Array(//11 russianannouncer
        new Array("#russianannouncer2","#dota_chatwheel_label_Dendi_voice","#dota_chatwheel_label_Solo_voice","#dota_chatwheel_label_4ce_voice","#dota_chatwheel_label_9pasha_voice","#dota_chatwheel_label_Adekvat_voice","#dota_chatwheel_label_Eiritel_voice","#dota_chatwheel_label_Bafik_voice","#dota_chatwheel_label_Maelstorm_voice"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(12,59,60,61,62,63,64,65,66)
    ),
    new Array(//12 russianannouncer2
        new Array("#russianannouncer3","#takaya_haliava","#aaah_aaah_chto","#a_net_net_da","#eto_takaya_dushka","#chto_eto_kakaya_zhest","#a_nu_ka_idi_suda","#kreasa_kreasa","#kak_boyge_te_byechenya"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(13,67,68,69,70,71,72,73,74)
    ),
    new Array(//13 russianannouncer3
        new Array("#russianannouncer4","#eto_ge_popayx_feeda","#wot_eto_bru","#da_da_da_nyet","#krasavchik","#bozhe_kak_eto_bolno","#oy_oy_bezhat","#eto_nenormalno","#eto_sochno"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(14,75,76,77,78,79,80,81,82)
    ),
    new Array(//14 russianannouncer4
        new Array("#bozhe_ti_posmotri","#zhil_do_konsta","#ay_ay_ay","#ehto_g_g","#eto_prosto_netchto","","","",""),
        new Array(true,true,true,true,true,false,false,false,false),
        new Array(83,84,85,86,87,0,0,0,0)
    ),
    new Array(//15 aghanim
        new Array("#aghanim_more","#dota_chatwheel_label_fall2021_all1","#dota_chatwheel_label_fall2021_team1","#dota_chatwheel_label_fall2021_all2","#dota_chatwheel_label_fall2021_team2","#dota_chatwheel_label_fall2021_all3","#dota_chatwheel_label_fall2021_team3","#dota_chatwheel_label_fall2021_all4","#dota_chatwheel_label_fall2021_team4"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(28,173,174,175,176,177,178,179,180)
        //new Array(88,89,90,91,92,0,0,0,0)old agha
    ),
    new Array(//16 diretideannouncer
        new Array("#diretidewheel1","#diretidewheel2","#diretidewheel3","#diretidewheel4","#diretidewheel5","diretidewheel6","diretidewheel7","",""),
        new Array(true,true,true,true,true,true,true,false,false),
        new Array(93,94,95,96,97,98,99,0,0)
    ),
    new Array(//17 koreancaster
        new Array("#kor_yes_no","#kor_scan","#kor_immortality","#kor_roshan","#kor_yolo","#kor_million_dollar_house","","",""),
        new Array(true,true,true,true,true,true,false,false,false),
        new Array(100,101,102,103,104,105,0,0,0)
    ),
    new Array(//18 epiccaster
        new Array("#epiccaster2","#goodness_gracious","#nakupuuu","#whats_cooking","#glados_chat_21","#eughahaha","#glados_chat_01","#glados_chat_07","#glados_chat_04"),
        new Array(false,true,true,true,true,true,true,true,true),
        new Array(19,106,107,108,109,110,111,112,113)
    ),
    new Array(//19 epiccaster2
        new Array("#easiest_money","#echo_slama_jama","#next_level","#oy_oy_oy","#ta_daaaa","","","",""),
        new Array(true,true,true,true,true,false,false,false,false),
        new Array(114,115,116,117,118,0,0,0,0)
    ),
    new Array(//20 Favourites
        new Array("#whtooltipff","","","","","","","",""),
        new Array(false,false,false,false,false,false,false,false,false),
        new Array(0,0,0,0,0,0,0,0,0)
    ),
    new Array(//21 exalted
        new Array("#dota_chatwheel_header_ddb_villains","#DDB_Isnt_It_Magical_Papa_label","#DDB_Stupid_Brave_label","#DDB_Very_Wise_label","","","#DDB_Do_You_Love_Me_2_label","#DDB_For_Eternity_label","#DDB_Run_Little_Mouse_label"),
        new Array(false,true,true,true,false,false,true,true,true),
        new Array(22,161,162,163,0,0,166,165,164)
    ),
    new Array(//22 more
        new Array("","#DDB_Form_Up_label","#DDB_Let_Me_In_label","#DDB_No_label","","","#DDB_Do_You_Love_Me_label","#DDB_You_Have_Failed_Me_label","#DDB_Death_label"),
        new Array(false,true,true,true,false,false,true,true,true),
        new Array(0,167,168,169,0,0,172,171,170)
    ),
    new Array(//23 dotaplus
        new Array("#boing","#moo","#orchit","#heehaw","#oops","#woopwoo","#kooka_laugh","#monkey_biz","#orangutan_kiss"),
        new Array(true,true,true,true,true,true,true,true,true),
        new Array(119,120,121,122,123,124,125,126,127)
    ),
    new Array(//24 dotaplus2
        new Array("#skeeter","#crowd_groan","#head_bonk","#record_scratch","#ta_da","#bockbock","#kiss","#ow","#party_horn"),
        new Array(true,true,true,true,true,true,true,true,true),
        new Array(128,129,130,131,132,133,134,135,136)
    ),
    new Array(//25 dotaplus3
        new Array("#snore","#yahoo","#rimshot","#charge","#frog","#crash","#applause","#sad_bone","#crybaby"),
        new Array(true,true,true,true,true,true,true,true,true),
        new Array(137,138,139,140,141,142,143,144,145)
    ),
    new Array(//26 diretide2020
        new Array("#black_cat","#ghost","#nightmare","#scream","#stabby","#laugh","","",""),
        new Array(true,true,true,true,true,true,false,false,false),
        new Array(146,147,148,149,150,151,0,0,0)
    ),
    new Array(//27 otherevents
        new Array("#sleighbells","#sparkling_celebration","#greevil_laughs","#frostivus_magic","#happy_penguin","#new_year_drums","#new_year_pig","#new_year_gong","#new_year_firecrackers"),
        new Array(true,true,true,true,true,true,true,true,true),
        new Array(152,153,154,155,156,157,158,159,160)
    ),
    new Array(//28 aghanim_more
        new Array("","#dota_chatwheel_label_fall2021_all5","#dota_chatwheel_label_fall2021_team5","","#aghanimwheel5","#aghanimwheel4","#aghanimwheel3","#aghanimwheel2","#aghanimwheel1"),
        new Array(false,true,true,false,true,true,true,true,true),
        new Array(0,181,182,0,92,91,90,89,88)
    ) 
);
for ( var i = 0; i < heronames.length; i++ )
{
    var msg = heronames[i];
    var numsb = new Array(false,false,false,false,false,false,false,false,false);
    var numsi = new Array(herostartrings+i*9,herostartrings+i*9+1,herostartrings+i*9+2,herostartrings+i*9+3,herostartrings+i*9+4,herostartrings+i*9+5,herostartrings+i*9+6,herostartrings+i*9+7,herostartrings+i*9+8);
    rings[rings.length] = new Array(msg,numsb,numsi);
}
for ( var i = 0; i < heronames2.length; i++ )
{
    var msg = new Array();
    var numsb = new Array(true,true,true,true,true,true,true,true,true);
    var numsi = new Array();
    for ( var x = 0; x < 9; x++ )
    {
        msg[x] = "#dota_chatwheel_label_"+heronames2[i]+mesarrs[x];
        numsi[x] = herostartnum+(i*9)+x;
    }
    rings[herostartrings+i] = new Array(msg,numsb,numsi);
}
var nowselect = 0;

function StartWheel() {
    // idk maybe remove these 2 lines for cosmetic content to work? 
    $("#PhrasesContainer").visible = false;
    $("#WHTooltip").visible = false;
    if ($("#PhrasesContainer").visible == false) {
        //GatherCoordinates();

        GameEvents.SendEventClientSide("horde_wheel", {type:true});

        $("#ChatWheelBackgroundScrim").visible = true;
        $("#ChatWheelBackgroundScrim").SetHasClass("Hidden", false);

        $("#PhrasesContainer").visible = true;
        //$("#PhrasesContainer").style.zIndex = "100px";
        GetMousePosition();
        FindDotaHudElement('ChatWheel').FindChild("PhrasesContainer").style.width = "0";
        FindDotaHudElement('ChatWheel').FindChild("PhrasesContainer").style.height = "0";
        FindDotaHudElement('SlicesBackgroundContainer').visible = false;

        FindDotaHudElement("Bubble").style.backgroundImage = "url('file://{images}/heroes/icons/npc_dota_hero_merlin.png')"

    } else if ($("#PhrasesContainer").visible == true) {
        StopWheel()
    }
}

function StartFavWheel() {
    if ($("#PhrasesContainer").visible == false) {
        OnSelect(2);
        //GatherCoordinates();

        GameEvents.SendEventClientSide("horde_wheel", {type:true});

        $("#PhrasesContainer").visible = true;
        GetMousePosition();
        FindDotaHudElement('ChatWheel').FindChild("PhrasesContainer").style.width = "0";
        FindDotaHudElement('ChatWheel').FindChild("PhrasesContainer").style.height = "0";
    } else if ($("#PhrasesContainer").visible == true) {
        StopWheel()
    }
}


let currentlySelected = -1;
let selectionIsActive = false;
let pauseSelection = 0;
let startPoint = new Array(0,0);
let radius = 25;
let vectorsArray = new Array();

const NUM_SLICES = 9;
const INNER_RADIUS = 25; // The radius of the empty space in the middle.
const OUTER_RADIUS = 560; // The outer edge of the wheel.

function GetMousePosition() {
    // If the wheel isn't visible, do nothing.
    if (!$("#PhrasesContainer").visible) {
        return;
    }
    
    // 1. Get mouse position and convert it to be relative to the screen's center.
    const pos = GameUI.GetCursorPosition();
    const centerX = Game.GetScreenWidth() / 2;
    const centerY = Game.GetScreenHeight() / 2;
    const mouseX = centerX - pos[0];
    // The Y coordinate is inverted because screen coordinates grow downwards, 
    // while mathematical coordinates grow upwards.
    const mouseY = centerY - pos[1];

    // 2. Calculate the distance (radius) from the center.
    const distance = Math.sqrt(mouseX * mouseX + mouseY * mouseY);

    let newSelected = -1;

    // --- NEW LOGIC TO MANAGE GREY OUT STATE ---
    const inActiveZone = distance > INNER_RADIUS && distance < OUTER_RADIUS;


    if (inActiveZone && !selectionIsActive) {
        // We just MOVED INTO the active selection zone.
        selectionIsActive = true;
        // Grey out all phrases initially.
        for (let i = 0; i < 9; i++) {
            $("#Phrase"+i).AddClass("GreyedOut");
        }
    } else if (!inActiveZone && selectionIsActive) {
        // We just MOVED OUT of the active zone (back to the center).
        selectionIsActive = false;
        // Make all phrases bright again.
        for (let i = 0; i < 9; i++) {
            $("#Phrase"+i).RemoveClass("GreyedOut");
        }
    }
    // --- END OF NEW LOGIC ---

    // 3. Check if the mouse is within the interactive ring of the wheel.
    if (inActiveZone) {
        // 4. Calculate the angle in degrees (0-360).
        // We use atan2 which is perfect for this. It returns radians.
        let angle = Math.atan2(mouseY, mouseX) * (180 / Math.PI); // Convert to degrees

        // Adjust the angle so that 0 degrees is straight up (North).
        // atan2 has 0 degrees pointing right (East). We subtract 90 to rotate.
        angle -= 70;
        if (angle < 0) {
            angle += 360; // Normalize to the 0-360 range.
        }

        // 5. Determine which slice the angle falls into.
        const sliceWidth = 360 / NUM_SLICES; // e.g., 360 / 9 = 40 degrees per slice
        
        newSelected = Math.floor(angle / sliceWidth);
    }
    
    // Update the UI only when the selection changes
    if (newSelected !== currentlySelected) {
        if (currentlySelected !== -1) {
            OnMouseOut(currentlySelected); // Clear old highlight
        }
        if (newSelected !== -1) {
            OnMouseOver(newSelected); // Add new highlight
        }
        currentlySelected = newSelected;
    }

    // Keep the loop running
    $.Schedule(1 / 60, GetMousePosition);
}

function GatherCoordinates() {  // 95-99% accurate
    let width = Game.GetScreenWidth()/2;
    let height = Game.GetScreenHeight()/2;
    for (let i=0;i<9;i++) {
        vectorsArray[i] = new Array(
            new Array(vPercentArray[i][0][0]*width/100, vPercentArray[i][0][1]*height/100),
            new Array(vPercentArray[i][1][0]*width/100, vPercentArray[i][1][1]*height/100)
        );
    }
    radius = 5.555556*height/100;
}

if (typeof GameUI.MouseEvents === 'undefined') {
    GameUI.MouseEvents = {};
}

if (!Array.isArray(GameUI.MouseEvents.mouseEventHandlers)) {
    GameUI.MouseEvents.mouseEventHandlers = [];
}

function ClearOut(excluded) {
    for (let i = 0; i < 9; i++) {
        if (i!=excluded)
            OnMouseOut(i);
    }
}
function ResumeSelection() {
    pauseSelection = 0;
}

function StopWheel() {
    if (currentlySelected != -1) {
        if (rings[nowselect][1][currentlySelected]) {
            GameEvents.SendCustomGameEventToServer("SelectVO", {num: rings[nowselect][2][currentlySelected]});
        } else if (nowselect == 20) {
            if (!rings[20][3]) rings[20][3] = new Array();
            GameEvents.SendCustomGameEventToServer("SelectFavoriteVO", {id: rings[nowselect][3][currentlySelected]});
        }
    }
    currentlySelected = -1;

    GameEvents.SendEventClientSide("horde_wheel", {type:false});

    $("#ChatWheelBackgroundScrim").visible = false;
    $("#ChatWheelBackgroundScrim").SetHasClass("Hidden", true);

    $("#PhrasesContainer").visible = false;
    $("#WHTooltip").visible = false;
    FindDotaHudElement('ChatWheel').FindChild("PhrasesContainer").style.width = "100%";
    FindDotaHudElement('ChatWheel').FindChild("PhrasesContainer").style.height = "100%";
    FindDotaHudElement('SlicesBackgroundContainer').visible = true;
    if (nowselect != 0)
    {
        $("#PhrasesContainer").RemoveAndDeleteChildren();
        for ( var i = 0; i < 9; i++ )
        {
            let sName = $.Localize(rings[0][0][i]);

            if (sName == "Muerta" && Players.GetPlayerSelectedHero(Game.GetLocalPlayerID()) == "npc_dota_hero_ceres") sName = "Wrathsfury";
            if (sName == "Juggernaut" && Players.GetPlayerSelectedHero(Game.GetLocalPlayerID()) == "npc_dota_hero_accursed_demon") sName = "Accursed Demon";
            if (sName == "Lina" && Players.GetPlayerSelectedHero(Game.GetLocalPlayerID()) == "npc_dota_hero_merlin") sName = "Merlin";
            if (sName == "Night Stalker" && Players.GetPlayerSelectedHero(Game.GetLocalPlayerID()) == "npc_dota_hero_undead_bandit") sName = "Undead Bandit";

            $.CreatePanel(`Button`, $("#PhrasesContainer"), 'Phrase'+i, {
                class: `MyPhrases`,
                onmouseactivate: 'OnSelect('+i+')',
                //onmouseover: 'OnMouseOver('+i+')',
                //onmouseout: 'OnMouseOut('+i+')',
            });

            $("#Phrase"+i).BLoadLayoutSnippet("Phrase");
            $("#Phrase"+i).GetChild(0).GetChild(0).visible = rings[0][1][i];
            $("#Phrase"+i).GetChild(0).GetChild(1).text = sName;
            $("#Phrase"+i).GetChild(0).GetChild(1).style.color = "white";
        }
        nowselect = 0;
    }
}

function RefreshGreyOutUI() {
    // Only apply styles if the grey-out mode is currently active.
    if (selectionIsActive) {
        for (let i = 0; i < 9; i++) {
            // First, grey out all phrase panels.
            $("#Phrase" + i).AddClass("GreyedOut");
        }
        // Then, if a slice is already selected, un-grey it.
        if (currentlySelected !== -1) {
            $("#Phrase" + currentlySelected).RemoveClass("GreyedOut");
        }
    }
}

let tiers = new Array();
tiers["Free"] = new Array(0, "gold");
tiers["Exalted"] = new Array(1, "#bf009a");
tiers["Arcane"] = new Array(2, "#9486d9");
tiers["Hallowed"] = new Array(3, "#a74abd");

let voice_tiers = new Array();
voice_tiers[2] = "Arcane";
voice_tiers[21] = "Exalted";


function OnSelect(num) {
    var newnum = rings[nowselect][2][num];
    var localPlayerStats = CustomNetTables.GetTableValue("local_data", "localboard"+Game.GetLocalPlayerID());

    if (voice_tiers[newnum] && bIsFreeUse == false && tiers[voice_tiers[newnum]][0] > tiers[localPlayerStats.donator][0]) {
        GameEvents.SendCustomGameEventToServer("ChatWheelLocked", {playerid: Game.GetLocalPlayerID(), level: voice_tiers[newnum]});
        return;
    }
    
    if (rings[nowselect][1][num])
    {
        GameEvents.SendCustomGameEventToServer("SelectVO", {num: newnum});
        StopWheel();
    }
    else
    {
        $("#PhrasesContainer").RemoveAndDeleteChildren();
        for ( var i = 0; i < 9; i++ )
        {
            $.CreatePanel(`Button`, $("#PhrasesContainer"), 'Phrase'+i, {
                class: `MyPhrases`,
                onmouseactivate: 'OnSelect('+i+')',
                //onmouseover: 'OnMouseOver('+i+')',
                //onmouseout: 'OnMouseOut('+i+')',
            });
            $("#Phrase"+i).BLoadLayoutSnippet("Phrase");
            $("#Phrase"+i).GetChild(0).GetChild(0).visible = rings[newnum][1][i];
            $("#Phrase"+i).GetChild(0).GetChild(1).text = $.Localize(rings[newnum][0][i]);
        }
        nowselect = newnum;

        RefreshGreyOutUI();
    }
}

function SetupFavorites() {
    let msg = new Array();
    let numsb = new Array();
    let numsi = new Array();

    for ( let i = 0; i < 9; i++ )
    {
        msg[i] = "";
        numsi[i] = 0;
        numsb[i] = false;
    }
    rings[20] = new Array(msg,numsb,numsi);
}

function UpdateFavorite(position, line_info) {
    if (!rings[20][3]) rings[20][3] = new Array();
    rings[20][0][position] = line_info[0];
    rings[20][3][position] = line_info[2];
}

function UpdateAllFavorites(event) {
    for (const id in event["active_lines"]) {
        //$.Msg(id)
        //$.Msg(event["active_lines"][id])
        UpdateFavorite(id, event["active_lines"][id]);
    }
}

function FindLabelByNum(num) {
    for (var key in rings) {
        var element = rings[key];
        for ( var i = 0; i < 9; i++ )
        {
            if (element[1][i] == true && element[2][i] == num)
            {
                return element[0][i];
            }
        }
    }
}

function OnMouseOver(num) {
    for ( var i = 0; i < 9; i++ )
    {
        if ($("#Wheel").BHasClass("ForWheel"+i))
            $( "#Wheel" ).RemoveClass( "ForWheel"+i );
    }
    $( "#Wheel" ).AddClass( "ForWheel"+num );
    $("#WHTooltip").visible = rings[nowselect][1][num];
    $("#WHTooltip").SetDialogVariableInt( "num", rings[nowselect][2][num]);
    $("#Phrase"+num).AddClass("MiniAraAra");
    $("#Phrase"+num).GetChild(0).AddClass("AraAra");
    $("#Phrase"+num).GetChild(0).GetChild(1).AddClass("ShineThisPlease");

    // ADD THIS LINE:
    $("#Phrase"+num).RemoveClass("GreyedOut"); // Make the selected phrase bright.
}

function OnMouseOut(num) {
    $("#WHTooltip").visible = false;
    $("#Phrase"+num).RemoveClass("MiniAraAra");
    $("#Phrase"+num).GetChild(0).RemoveClass("AraAra");
    $("#Phrase"+num).GetChild(0).GetChild(1).RemoveClass("ShineThisPlease");

    // ADD THIS LINE:
    if (selectionIsActive) {
        $("#Phrase"+num).AddClass("GreyedOut"); // Make the deselected phrase grey again.
    }
}

LocalDataLoaded()
function LocalDataLoaded() {
    let hero = Players.GetPlayerSelectedHero(Game.GetLocalPlayerID());
    let sUnit = Players.GetPlayerSelectedHero(Game.GetLocalPlayerID());

    if (hero == "npc_dota_hero_ceres") hero = "npc_dota_hero_muerta";
    if (hero == "npc_dota_hero_accursed_demon") hero = "npc_dota_hero_juggernaut";
    if (hero == "npc_dota_hero_merlin") hero = "npc_dota_hero_lina";
    if (hero == "npc_dota_hero_undead_bandit") hero = "npc_dota_hero_night_stalker";

    $("#HeroImage").heroname = hero;

    if (sUnit == "npc_dota_hero_ceres" || sUnit == "npc_dota_hero_accursed_demon" || sUnit == "npc_dota_hero_merlin" || sUnit == "npc_dota_hero_undead_bandit") {
        FindDotaHudElement("ChatWheel").FindChildTraverse("Bubble").style.visibility = "visible"
        FindDotaHudElement("ChatWheel").FindChildTraverse("Bubble").style.backgroundImage = "url('file://{images}/heroes/icons/"+sUnit+".png')"
        FindDotaHudElement("ChatWheel").FindChildTraverse("Bubble").style.backgroundRepeat = "no-repeat"
        FindDotaHudElement("ChatWheel").FindChildTraverse("Bubble").style.backgroundSize = "100%"
    }
    
    for ( let i = 0; i < 9; i++ )
    {
        let sName = $.Localize(rings[0][0][i]);

        if (sName == "Muerta" && sUnit == "npc_dota_hero_ceres") sName = "Wrathsfury";
        if (sName == "Juggernaut" && sUnit == "npc_dota_hero_accursed_demon") sName = "Accursed Demon";
        if (sName == "Lina" && sUnit == "npc_dota_hero_merlin") sName = "Merlin";
        if (sName == "Night Stalker" && sUnit == "npc_dota_hero_undead_bandit") sName = "Undead Bandit";

        $.CreatePanel(`Button`, $("#PhrasesContainer"), 'Phrase'+i, {
            class: `MyPhrases`,
            onmouseactivate: 'OnSelect('+i+')',
            //onmouseover: 'OnMouseOver('+i+')',
            //onmouseout: 'OnMouseOut('+i+')',
        });
        $("#Phrase"+i).BLoadLayoutSnippet("Phrase");
        $("#Phrase"+i).GetChild(0).GetChild(0).visible = rings[0][1][i];
        $("#Phrase"+i).GetChild(0).GetChild(1).text = sName;
        $("#Phrase"+i).GetChild(0).GetChild(1).style.color = "white";
    }
    //GatherCoordinates();
    RegisterChatWheel();
    CheckGlobalSettings();
}

function CheckGlobalSettings() {
    let hSettings = CustomNetTables.GetTableValue("server_data", "global_settings");

    if (hSettings != null && hSettings["free_chat"]) {
        bIsFreeUse = hSettings["free_chat"];
    }
}

function RegisterChatWheel() {
    let sRandomString = Math.random().toString(36).substr(2, 5);
    let sRandomString2 = Math.random().toString(36).substr(2, 5);
    // ChatWheel
    Game.AddCommand("+"+ sRandomString, StartWheel, '', 0);
    Game.AddCommand("-"+ sRandomString, StopWheel, '', 0);
    var vanilla_keybind = GetKeyBind("HeroChatWheel").toLowerCase();
    if (vanilla_keybind == undefined || vanilla_keybind == "") {
        vanilla_keybind = "k";
    }
    GameEvents.SendCustomGameEventToServer("ChatWheelSetup", {playerid: Game.GetLocalPlayerID(), key: vanilla_keybind});
    Game.CreateCustomKeyBind(vanilla_keybind, "+"+sRandomString);
    //FavWheel
    Game.AddCommand("+" + sRandomString2, StartFavWheel, '', 0);
    Game.AddCommand("-" + sRandomString2, StopWheel, '', 0);
    if (vanilla_keybind == "k") {
        vanilla_keybind = "l";
    } else {
        vanilla_keybind = "k";
    }
    GameEvents.SendCustomGameEventToServer("FavWheelSetup", {playerid: Game.GetLocalPlayerID(), key: vanilla_keybind});
    Game.CreateCustomKeyBind(vanilla_keybind, "+" + sRandomString2);
}

(function() {
    $("#Wheel").visible = false;
    $("#Bubble").visible = false;
    $("#PhrasesContainer").visible = false;
    $("#WHTooltip").visible = false;

    SetupFavorites();
    GameEvents.Subscribe("load_chatwheel", LocalDataLoaded);
    GameEvents.Subscribe("ChatWheel:UpdateAlllFavorites", UpdateAllFavorites);
})();

var ChatWheelMouseCallback = function(eventName, arg, arg2, arg3) {
    if (arg == 0 && $("#PhrasesContainer").visible == true && currentlySelected != -1){
        pauseSelection = 1;
        let num = currentlySelected;
        currentlySelected = -1;
        OnSelect(num);
        $.Schedule(1/20, ResumeSelection)
        //return true; this results in "double" clicks for some reason (few reasons but commenting this out doesnt hurt since its left click)
    }
};

GameUI.MouseEvents.mouseEventHandlers.push(ChatWheelMouseCallback);
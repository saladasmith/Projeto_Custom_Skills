(function () {
    "use strict";

    var modeState = { mode: "normal", locked: false, host: false };
    var draftState = { active: false, players: {} };
    var activeTab = "all";
    var selectedHero = "";
    var selectedSlot = 1;
    var searchText = "";
    var timerEndsAt = 0;
    var localReady = false;

    function localPlayerID() { return Game.GetLocalPlayerID(); }
    function localPlayerInfo() {
        try { return Game.GetLocalPlayerInfo() || {}; } catch (e) { return {}; }
    }
    function panel(id) { return $.GetContextPanel().FindChildTraverse(id); }
    function localize(key, fallback) {
        var value = $.Localize(key);
        return !value || value === key || value.charAt(0) === "#" ? fallback : value;
    }
    function getOwnDraft() {
        return draftState.players[String(localPlayerID())] || { picks: {}, ready: false, hero: "" };
    }
    function displayHero(heroName) {
        if (!heroName) return "Herói";
        var shortName = heroName.replace(/^npc_dota_hero_/, "");
        return localize("#" + heroName, shortName.replace(/_/g, " "));
    }
    function abilityLabel(name) {
        return localize("#DOTA_Tooltip_ability_" + name, name.replace(/_/g, " "));
    }
    function sourceLabel(entry) {
        var sources = entry.sources || [];
        if (!sources.length) return entry.sourceKinds && entry.sourceKinds.indexOf("neutral") >= 0 ? "Habilidade neutra" : "Habilidade de herói";
        if (sources[0].indexOf("npc_dota_neutral_") === 0) return "Neutra · " + sources[0].replace("npc_dota_neutral_", "").replace(/_/g, " ");
        return displayHero("npc_dota_hero_" + sources[0]);
    }
    function abilityIsAvailable(entry) {
        var ownID = String(localPlayerID());
        var usage = 0;
        var heroSources = entry.sources || [];
        var kinds = entry.sourceKinds || [];
        var hasSelectedSourceHero = false;
        Object.keys(draftState.players || {}).forEach(function (id) {
            var info = draftState.players[id] || {};
            var hero = (info.hero || "").replace(/^npc_dota_hero_/, "");
            if (heroSources.indexOf(hero) >= 0) hasSelectedSourceHero = true;
            if (id === ownID) return;
            var picks = info.picks || {};
            var pickedAny = Object.keys(picks).some(function (slot) { return !!picks[slot]; });
            if (pickedAny) {
                Object.keys(picks).forEach(function (slot) { if (picks[slot] === entry.name) usage++; });
            } else if ((info.nativeSkills || []).indexOf(entry.name) >= 0) {
                usage++;
            }
        });
        var limit = kinds.indexOf("hero") >= 0 && hasSelectedSourceHero ? 2 : 1;
        return usage < limit;
    }
    function send(eventName, payload) { GameEvents.SendCustomGameEventToServer(eventName, payload || {}); }

    var CustomSkillsUI = {};
    window.CustomSkillsUI = CustomSkillsUI;

    CustomSkillsUI.SetMode = function (mode) {
        if (!modeState.host || modeState.locked) return;
        send("custom_skills_set_mode", { mode: mode, host_privileges: 1 });
    };

    CustomSkillsUI.SetTab = function (tab) {
        activeTab = tab;
        selectedHero = "";
        updateTabs();
        renderHeroFilters();
        renderSkills();
    };

    CustomSkillsUI.OnSearchChanged = function () {
        var search = panel("SkillSearch");
        searchText = search ? search.text.toLowerCase().trim() : "";
        renderHeroFilters();
        renderSkills();
    };

    CustomSkillsUI.SelectHero = function (hero) {
        selectedHero = hero;
        renderHeroFilters();
        renderSkills();
    };

    CustomSkillsUI.SelectSlot = function (slot) {
        selectedSlot = slot;
        renderChosenSkills();
    };

    CustomSkillsUI.SelectAbility = function (name) {
        var entry = CustomSkillsCatalog.filter(function (item) { return item.name === name; })[0];
        if (entry && !abilityIsAvailable(entry)) {
            Game.EmitSound("General.Cancel");
            return;
        }
        var own = getOwnDraft();
        var picks = own.picks || {};
        for (var key in picks) {
            if (picks[key] === name && Number(key) !== selectedSlot) {
                Game.EmitSound("General.Cancel");
                return;
            }
        }
        send("custom_skills_select_ability", { slot: selectedSlot, ability: name });
        Game.EmitSound("ui_generic_button_click");
    };

    CustomSkillsUI.ClearSlot = function (slot) {
        if (!draftState.active) return;
        send("custom_skills_select_ability", { slot: slot, ability: "" });
    };

    CustomSkillsUI.Move = function (from, to) {
        send("custom_skills_move_ability", { from: from, to: to });
    };

    CustomSkillsUI.ToggleOrderPanel = function () {
        if (draftState.active) return;
        var root = panel("CustomSkillsDraftRoot");
        var label = panel("OpenSkillOrderLabel");
        if (!root) return;
        root.visible = !root.visible;
        if (label) label.text = root.visible ? "FECHAR" : "ORDENAR SKILLS";
    };

    CustomSkillsUI.ToggleReady = function () {
        if (localReady) return;
        localReady = true;
        send("custom_skills_set_ready", { ready: 1 });
        updateReadyButton();
    };

    function updateModePanel() {
        var hostFlag = localPlayerInfo().player_has_host_privileges;
        var host = hostFlag === true || hostFlag === 1;
        modeState.host = host;
        var status = panel("ModeStatus");
        var note = panel("ModeHostNote");
        if (status) status.text = modeState.mode === "custom" ? "Modo Custom Skills selecionado" : "Modo normal selecionado";
        if (note) note.text = modeState.locked ? "Modo travado para esta partida." : host ? "Você criou a sala; escolha o modo da partida." : "Somente quem criou a sala pode escolher.";
        ["NormalModeButton", "CustomModeButton"].forEach(function (id) {
            var button = panel(id);
            if (!button) return;
            var chosen = (id === "NormalModeButton" && modeState.mode === "normal") || (id === "CustomModeButton" && modeState.mode === "custom");
            button.SetHasClass("Selected", chosen);
            button.SetHasClass("Disabled", !host || modeState.locked);
            button.enabled = host && !modeState.locked;
        });
    }

    function updateTabs() {
        ["all", "heroes", "neutrals", "magical", "physical", "pure", "summons", "passives"].forEach(function (tab) {
            var button = panel("tab_" + tab);
            if (button) button.SetHasClass("Selected", activeTab === tab);
        });
    }

    function isInCategory(entry) {
        var kinds = entry.sourceKinds || [];
        if (activeTab === "all") return true;
        if (activeTab === "heroes") return kinds.indexOf("hero") >= 0 && (selectedHero === "" || (entry.sources || []).indexOf(selectedHero) >= 0);
        if (activeTab === "neutrals") return kinds.indexOf("neutral") >= 0;
        if (activeTab === "magical" || activeTab === "physical" || activeTab === "pure") return entry.damage === activeTab;
        if (activeTab === "summons") return entry.summon === true;
        if (activeTab === "passives") return entry.passive === true;
        return true;
    }

    function renderHeroFilters() {
        var parent = panel("HeroFilters");
        if (!parent) return;
        parent.RemoveAndDeleteChildren();
        var visible = activeTab === "heroes" && searchText === "";
        parent.visible = visible;
        if (!visible) return;

        var heroSet = {};
        CustomSkillsCatalog.forEach(function (entry) {
            if ((entry.sourceKinds || []).indexOf("hero") >= 0) {
                (entry.sources || []).forEach(function (hero) { if (hero.indexOf("npc_dota_hero_") !== 0) heroSet[hero] = true; });
            }
        });
        var allButton = $.CreatePanel("Button", parent, "hero_filter_all");
        allButton.AddClass("HeroFilterButton");
        allButton.AddClass("HeroNameFilter");
        allButton.SetHasClass("Selected", selectedHero === "");
        allButton.SetPanelEvent("onactivate", function () { CustomSkillsUI.SelectHero(""); });
        var allLabel = $.CreatePanel("Label", allButton, ""); allLabel.text = "TODOS"; allLabel.AddClass("HeroAllLabel");

        Object.keys(heroSet).sort().forEach(function (hero) {
            var button = $.CreatePanel("Button", parent, "hero_filter_" + hero);
            button.AddClass("HeroFilterButton");
            button.SetHasClass("Selected", selectedHero === hero);
            button.SetPanelEvent("onactivate", function () { CustomSkillsUI.SelectHero(hero); });
            var image = $.CreatePanel("DOTAHeroImage", button, "");
            image.heroname = "npc_dota_hero_" + hero;
            image.heroimagestyle = "portrait";
        });
    }

    function addAbilityTooltip(card, name) {
        card.SetPanelEvent("onmouseover", function () {
            $.DispatchEvent("DOTAShowAbilityTooltip", card, name);
        });
        card.SetPanelEvent("onmouseout", function () {
            $.DispatchEvent("DOTAHideAbilityTooltip", card);
        });
    }

    function renderSkills() {
        var list = panel("SkillList");
        var empty = panel("SkillEmpty");
        if (!list) return;
        list.RemoveAndDeleteChildren();
        var matches = CustomSkillsCatalog.filter(function (entry) {
            if (searchText !== "") {
                var text = (entry.name + " " + (entry.sources || []).join(" ") + " " + abilityLabel(entry.name)).toLowerCase();
                return text.indexOf(searchText) >= 0;
            }
            return isInCategory(entry);
        });
        matches.forEach(function (entry) {
            var card = $.CreatePanel("Button", list, "skill_" + entry.name);
            card.AddClass("SkillCard");
            var available = abilityIsAvailable(entry);
            card.SetHasClass("Unavailable", !available);
            card.enabled = available;
            card.SetPanelEvent("onactivate", function () { CustomSkillsUI.SelectAbility(entry.name); });
            addAbilityTooltip(card, entry.name);
            var icon = $.CreatePanel("DOTAAbilityImage", card, "");
            icon.AddClass("SkillIcon"); icon.abilityname = entry.name;
            var textPanel = $.CreatePanel("Panel", card, ""); textPanel.AddClass("SkillCardText");
            var name = $.CreatePanel("Label", textPanel, ""); name.AddClass("SkillName"); name.text = abilityLabel(entry.name);
            var source = $.CreatePanel("Label", textPanel, ""); source.AddClass("SkillSource"); source.text = sourceLabel(entry);
            var add = $.CreatePanel("Panel", card, ""); add.AddClass("SkillAdd");
            var plus = $.CreatePanel("Label", add, ""); plus.text = "+";
        });
        if (empty) empty.visible = matches.length === 0;
    }

    function renderChosenSkills() {
        var parent = panel("ChosenSkills");
        if (!parent) return;
        parent.RemoveAndDeleteChildren();
        var own = getOwnDraft();
        var picks = own.picks || {};
        var heroLabel = panel("DraftHeroName");
        if (heroLabel) heroLabel.text = displayHero(own.hero).toUpperCase();
        for (var i = 1; i <= 6; i++) {
            (function (slot) {
                var ability = picks[String(slot)] || picks[slot] || "";
                var row = $.CreatePanel("Button", parent, "chosen_slot_" + slot);
                row.AddClass("ChosenSkill"); row.SetHasClass("Empty", ability === ""); row.SetHasClass("Selected", selectedSlot === slot);
                row.SetPanelEvent("onactivate", function () { CustomSkillsUI.SelectSlot(slot); });
                var number = $.CreatePanel("Label", row, ""); number.AddClass("ChosenSkillIndex"); number.text = String(slot);
                if (ability !== "") {
                    var icon = $.CreatePanel("DOTAAbilityImage", row, ""); icon.AddClass("ChosenSkillIcon"); icon.abilityname = ability;
                    var label = $.CreatePanel("Label", row, ""); label.AddClass("ChosenSkillName"); label.text = abilityLabel(ability);
                    var up = $.CreatePanel("Button", row, ""); up.AddClass("MoveButton");
                    var upLabel = $.CreatePanel("Label", up, ""); upLabel.text = "↑";
                    up.SetPanelEvent("onactivate", function () { if (slot > 1) CustomSkillsUI.Move(slot, slot - 1); });
                    var down = $.CreatePanel("Button", row, ""); down.AddClass("MoveButton");
                    var downLabel = $.CreatePanel("Label", down, ""); downLabel.text = "↓";
                    down.SetPanelEvent("onactivate", function () { if (slot < 6) CustomSkillsUI.Move(slot, slot + 1); });
                    if (draftState.active) {
                        var clear = $.CreatePanel("Button", row, ""); clear.AddClass("MoveButton");
                        var clearLabel = $.CreatePanel("Label", clear, ""); clearLabel.text = "×";
                        clear.SetPanelEvent("onactivate", function () { CustomSkillsUI.ClearSlot(slot); });
                    }
                } else {
                    var emptyLabel = $.CreatePanel("Label", row, ""); emptyLabel.AddClass("ChosenSkillName"); emptyLabel.text = "Espaço vazio";
                }
            })(i);
        }
    }

    function renderPlayers() {
        var parent = panel("DraftPlayers");
        if (!parent) return;
        parent.RemoveAndDeleteChildren();
        Object.keys(draftState.players || {}).sort(function (a, b) { return Number(a) - Number(b); }).forEach(function (id) {
            var info = draftState.players[id];
            var row = $.CreatePanel("Panel", parent, "draft_player_" + id); row.AddClass("DraftPlayer");
            var image = $.CreatePanel("DOTAHeroImage", row, ""); image.AddClass("DraftPlayerHero"); image.heroname = info.hero || "npc_dota_hero_axe";
            var player = Game.GetPlayerInfo(Number(id));
            var name = $.CreatePanel("Label", row, ""); name.AddClass("DraftPlayerName"); name.text = player ? player.player_name : ("Jogador " + id);
            var ready = $.CreatePanel("Label", row, ""); ready.AddClass("DraftPlayerReady"); ready.text = info.ready ? "PRONTO" : "ESCOLHENDO";
        });
    }

    function updateReadyButton() {
        var button = panel("ReadyButton");
        var label = panel("ReadyText");
        if (button) { button.enabled = !localReady; button.SetHasClass("Ready", localReady); }
        if (label) label.text = localReady ? "PRONTO" : "CONFIRMAR PRONTO";
    }

    function renderDraft() {
        renderChosenSkills(); renderPlayers(); renderSkills(); renderHeroFilters(); updateReadyButton();
    }

    function tickTimer() {
        var timer = panel("DraftTimer");
        if (timer && timerEndsAt > 0) {
            var remaining = Math.max(0, Math.ceil(timerEndsAt - Game.GetGameTime()));
            timer.text = ("0" + Math.floor(remaining / 60)).slice(-2) + ":" + ("0" + (remaining % 60)).slice(-2);
            if (remaining > 0 && draftState.active) $.Schedule(1, tickTimer);
        }
    }

    function onModeUpdate(data) {
        modeState.mode = data.mode || "normal";
        modeState.locked = data.locked === true || data.locked === 1;
        updateModePanel();
    }
    function onDraftOpen(data) {
        var root = panel("CustomSkillsDraftRoot");
        if (!root) return;
        draftState.active = true;
        localReady = false;
        timerEndsAt = Game.GetGameTime() + Number(data.duration || 300);
        root.visible = true;
        send("custom_skills_request_state", {});
        renderDraft();
        tickTimer();
    }
    function onDraftUpdate(data) {
        draftState.players = data.players || {};
        localReady = !!(getOwnDraft().ready);
        renderDraft();
    }
    function onDraftClose() {
        draftState.active = false;
        var root = panel("CustomSkillsDraftRoot");
        var button = panel("OpenSkillOrderButton");
        var title = panel("DraftTitle");
        var instructions = panel("DraftInstructions");
        if (root) {
            root.SetHasClass("InGameOrder", true);
            root.visible = false;
        }
        if (button) button.visible = true;
        if (title) title.text = "ORDENE SUAS HABILIDADES";
        if (instructions) instructions.text = "Use as setas para reorganizar as habilidades durante a partida.";
        renderDraft();
    }
    function onPickRejected() {
        var subtitle = panel("DraftSubtitle");
        if (subtitle) subtitle.text = "Essa habilidade já atingiu o limite de escolhas da partida.";
        Game.EmitSound("General.Cancel");
    }

    GameEvents.Subscribe("custom_skills_mode_update", onModeUpdate);
    GameEvents.Subscribe("custom_skills_draft_open", onDraftOpen);
    GameEvents.Subscribe("custom_skills_draft_update", onDraftUpdate);
    GameEvents.Subscribe("custom_skills_draft_close", onDraftClose);
    GameEvents.Subscribe("custom_skills_pick_rejected", onPickRejected);

    function refreshHostState() {
        updateModePanel();
        if (!modeState.host && !modeState.locked) $.Schedule(1, refreshHostState);
    }
    $.Schedule(0.2, function () {
        refreshHostState();
        updateTabs();
        send("custom_skills_request_state", {});
    });
})();

let bSupporter = false;
let bOpen = false;
let bInfoOpen = false;

const WRAPPER = $("#DDContainer");
const TOGGLE_BUTTON = $("#ToggleDD");
const SOURCE_PANEL = $("#DDSourceContainer");
const PHYS_PANEL = $("#DDPhys");
const MAGIC_PANEL = $("#DDMagic");
const PURE_PANEL = $("#DDPure");
const INFO = $("#PatreonOnly");

const PHYS_LABEL = $("#DDPhys").GetChild(0);
const MAGIC_LABEL = $("#DDMagic").GetChild(0);
const PURE_LABEL = $("#DDPure").GetChild(0);

let MISC_RESOURCE = {
	["attack"]: new Array(
		"file://{resources}/images/custom_game/dps_tracker/attack.png",
		"#DOTA_Glossary_Damage_BasicAttacks"
	),
	["illusion"]: new Array(
		"file://{images}/spellicons/modifier_illusion.png",
		"#KillEaterEvent_ShadowDemon_DamageWithIllusions"
	),
	["summon"]: new Array("file://{images}/spellicons/enigma_demonic_conversion.png", "#DOTA_Glossary_Summons"),
};

function SetupBars() {
	let nLocalID = Game.GetLocalPlayerID();

	if (nLocalID == null || nLocalID === -1) return;

	PHYS_PANEL.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", PHYS_PANEL, $.Localize("#DOTA_Glossary_PhysicalDamage"));
	});

	PHYS_PANEL.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	MAGIC_PANEL.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", MAGIC_PANEL, $.Localize("#DOTA_Glossary_MagicalDamage"));
	});

	MAGIC_PANEL.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	PURE_PANEL.SetPanelEvent("onmouseover", () => {
		$.DispatchEvent("DOTAShowTextTooltip", PURE_PANEL, $.Localize("#DOTA_Glossary_PureDamage"));
	});

	PURE_PANEL.SetPanelEvent("onmouseout", () => {
		$.DispatchEvent("DOTAHideTextTooltip");
	});

	PHYS_LABEL.SetDialogVariableInt("physical_dd_percent", 0);
	MAGIC_LABEL.SetDialogVariableInt("magical_dd_percent", 0);
	PURE_LABEL.SetDialogVariableInt("pure_dd_percent", 0);

	let hStats = CustomNetTables.GetTableValue("local_data", "localboard" + Game.GetLocalPlayerID());
	//hStats.donator = "Free"

	if (hStats && hStats.donator != "Free") {
		bSupporter = true;
		ToggleDDInfo();
	} else {
		TOGGLE_BUTTON.style.visibility = "collapse";
		//TOGGLE_BUTTON.SetHasClass("Highlight", true);
	}
}

function UpdateDamage(params) {
	if (!bSupporter) return;

	let RawTypes = params.RawTypes;
	let nPhys = RawTypes[DAMAGE_TYPES.DAMAGE_TYPE_PHYSICAL] || 1;
	let nMagic = RawTypes[DAMAGE_TYPES.DAMAGE_TYPE_MAGICAL] || 1;
	let nPure = RawTypes[DAMAGE_TYPES.DAMAGE_TYPE_PURE] || 1;
	let nTotal = nPhys + nMagic + nPure;

	nTotal = nTotal > 0 ? nTotal : 100;

	nPhys = Math.round((nPhys * 100) / nTotal);
	nMagic = Math.round((nMagic * 100) / nTotal);
	nPure = Math.round((nPure * 100) / nTotal);

	PHYS_PANEL.style.width = `${nPhys}%`;
	MAGIC_PANEL.style.width = `${nMagic}%`;
	PURE_PANEL.style.width = `${nPure}%`;

	PHYS_LABEL.SetDialogVariableInt("physical_dd_percent", nPhys);
	MAGIC_LABEL.SetDialogVariableInt("magical_dd_percent", nMagic);
	PURE_LABEL.SetDialogVariableInt("pure_dd_percent", nPure);

	UpdateDamageSources(nTotal, params.Sources);
}

function UpdateDamageSources(nTotal, hSources) {
	for (const sName in hSources) {
		let hCurrentSource = SOURCE_PANEL.FindChildTraverse(sName);

		if (!hCurrentSource) {
			hCurrentSource = $.CreatePanel("Panel", SOURCE_PANEL, sName);

			if (sName.startsWith("item_")) {
				hCurrentSource.BLoadLayoutSnippet("DSItem");
				hCurrentSource.GetChild(0).itemname = sName;
			} else if (MISC_RESOURCE[sName]) {
				hCurrentSource.BLoadLayoutSnippet("DSMisc");
				hCurrentSource.GetChild(0).SetImage(MISC_RESOURCE[sName][0]);
				hCurrentSource.SetPanelEvent("onmouseover", () =>
					$.DispatchEvent("DOTAShowTextTooltip", hCurrentSource, $.Localize(MISC_RESOURCE[sName][1]))
				);
			} else {
				hCurrentSource.BLoadLayoutSnippet("DSAbility");
				hCurrentSource.GetChild(0).abilityname = sName;
				hCurrentSource.SetPanelEvent("onmouseover", () =>
					$.DispatchEvent("DOTAShowAbilityTooltip", hCurrentSource, sName)
				);
			}
			hCurrentSource.SetPanelEvent("onmouseout", function () {
				$.DispatchEvent("DOTAHideAbilityTooltip");
				$.DispatchEvent("DOTAHideTextTooltip");
			});
			hCurrentSource.SetHasClass("DamageInstanceShow", true);
			Game.EmitSound("Shop.PanelDown");
		}

		const hNumPanel = hCurrentSource.GetChild(1);
		hNumPanel.SetDialogVariable("damage", Math.floor(hSources[sName]));
		hCurrentSource.flCurrentDamage = hSources[sName];

		const hProgress = hNumPanel.GetChild(1);
		hProgress.value = hSources[sName] / nTotal;
	}

	let children = SOURCE_PANEL.Children();
	children.sort((a, b) =>
		a.flCurrentDamage < b.flCurrentDamage ? 1 : b.flCurrentDamage < a.flCurrentDamage ? -1 : 0
	);
	for (let i = 0; i < children.length; i++) {
		if (children[i + 1]) {
			SOURCE_PANEL.MoveChildAfter(children[i + 1], children[i]);
		}
	}
}

function ToggleDDInfo() {
	bOpen = !bOpen;
	WRAPPER.SetHasClass("ExtendedCont", bOpen);
	TOGGLE_BUTTON.SetHasClass("Extended", bOpen);

	Game.EmitSound("ui.option_toggle");
}

function CheckStatus() {
	if (!bSupporter) {
		TOGGLE_BUTTON.SetHasClass("Highlight", false);
		TogglePatreonInfo();
	} else {
		ToggleDDInfo();
	}
}

function TogglePatreonInfo() {
	bInfoOpen = !bInfoOpen;
	if (bInfoOpen) {
		Game.EmitSound("ui.set_favourite");
		INFO.style.visibility = "visible";
	} else {
		Game.EmitSound("ui.profile_close");

		$.Schedule(0.3, () => {
			INFO.style.visibility = "collapse";
		});
	}

	INFO.SetHasClass("ExtendedInfo", bInfoOpen);
}

function CheckHUD() {
	if (Game.IsHUDFlipped() && !bSupporter && !bOpen) {
		ToggleDDInfo();
	} else if (!Game.IsHUDFlipped() && !bSupporter && bOpen) {
		ToggleDDInfo();
	}

	$.Schedule(3, CheckHUD);
}

(function () {
	GameEvents.Subscribe("DPSTracker:LoadTracker", SetupBars);
	GameEvents.Subscribe("DPSTracker:UpdateDamage", UpdateDamage);
	CheckHUD();
})();
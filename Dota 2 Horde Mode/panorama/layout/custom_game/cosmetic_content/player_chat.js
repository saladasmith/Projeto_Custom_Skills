/*****************************************************************************/

function CreateVoiceLineMessage(event) {
    RequestAllGuildNames()
    if (event.player_id < 0) return;

	let message_panel = NewChatLine();
    const playerInfo = Game.GetPlayerInfo(event.player_id);
    let player_name = GameUI.CustomUIConfig().player_fullnames[event.player_id];
    let text =  `<font color="${GetRealPlayerColor(event.player_id)}">${player_name}</font><font color="#faeac9">:</font> `;
    
    $.CreatePanel("Panel", message_panel, "", { class: "HeroBadge PlusHeroBadgeIconSmall", selectionpos: "auto" });

    const heroIcon = $.CreatePanel("Image", message_panel, "", { class: "HeroIcon", selectionpos: "auto" });
    heroIcon.SetImage("file://{images}/heroes/" + playerInfo.player_selected_hero + ".png");
    heroIcon.style.marginTop = "1px"

    let real_text = $.CreatePanel("Label", message_panel, "", {
		class: "ChatLine",
		html: "true",
	});

    real_text.style.width = "fit-children";
    real_text.style.verticalAlign = "top"
    real_text.text = text;

    let chatwheel_message = $.CreatePanel("DOTAChatWheelMessage", message_panel, "ChatWheel_Custom");

    $.Schedule(1/30, () => {
        chatwheel_message.AddClass("HasSource");
        chatwheel_message.AddClass("HasSound");
    
        chatwheel_message.SetAttributeString("vertical-align", "top");
        chatwheel_message.SetDialogVariable("text", event.message);
        chatwheel_message.SetDialogVariable("source", event.source);
        
        if (event.translation != undefined) {
            chatwheel_message.AddClass("HasTranslation");
            chatwheel_message.SetDialogVariable("translation", event.translation);
        }
    })

    Game.EmitSound(event.sound)
}

/*****************************************************************************/

function NewChatLine() {
	let chat_panel = FindDotaHudElement("ChatLinesPanel");

	let chat_line = $.CreatePanel("Panel", chat_panel, "", {
		class: "ChatLine",
		html: "true",
		selectionpos: "auto",
		hittest: "false",
		hittestchildren: "false",
	});

	chat_line.style.flowChildren = "right";
	chat_line.style.color = "#faeac9";
    chat_line.SetAttributeString("ChatTime", Game.GetGameTime().toFixed(3));

	return chat_line;
}

/*****************************************************************************/

(function() {
    GameEvents.Subscribe("ChatWheel:EmitVoiceLine", CreateVoiceLineMessage);
})();
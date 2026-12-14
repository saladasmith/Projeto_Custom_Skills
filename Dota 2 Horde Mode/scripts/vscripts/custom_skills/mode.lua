-- Escolha do modo Custom Skills (somente o host).
-- Teste inicial: o host digita no chat "-customskills" ou "-original".
-- Padrao: Original. Quando o painel do Panorama estiver pronto, o comando sera substituido por ele.

HORDE_HOST_ACCOUNT_ID = 67855589

function GameMode:InitCustomSkillsMode()
    self.customSkillsEnabled = false
    ListenToGameEvent("player_chat", Dynamic_Wrap(GameMode, "OnHordeModeChat"), self)
    print("[CustomSkills] Modo inicial: Original")
end

function GameMode:IsCustomSkillsEnabled()
    return self.customSkillsEnabled == true
end

function GameMode:IsHordeHost(playerID)
    return PlayerResource:GetSteamAccountID(playerID) == HORDE_HOST_ACCOUNT_ID
end

-- A troca so vale antes da partida comecar (setup e selecao de herois)
function GameMode:CanChangeHordeMode()
    local state = GameRules:State_Get()
    return state == DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP or state == DOTA_GAMERULES_STATE_HERO_SELECTION
end

function GameMode:SetCustomSkillsMode(enabled)
    self.customSkillsEnabled = enabled
    print("[CustomSkills] Modo definido: " .. (enabled and "Custom Skills" or "Original"))
end

function GameMode:OnHordeModeChat(params)
    local sMessage = string.lower(params.text or "")
    sMessage = sMessage:match("^%s*(.-)%s*$")

    if sMessage ~= "-customskills" and sMessage ~= "-original" then
        return
    end

    if not GameMode:IsHordeHost(params.playerid) then
        print("[CustomSkills] Comando ignorado: quem digitou nao e o host.")
        return
    end

    if not GameMode:CanChangeHordeMode() then
        print("[CustomSkills] Comando ignorado: a partida ja comecou.")
        return
    end

    GameMode:SetCustomSkillsMode(sMessage == "-customskills")
end

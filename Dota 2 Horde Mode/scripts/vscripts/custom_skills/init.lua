CUSTOM_SKILLS_PICK_TIME = 300
CUSTOM_SKILLS_SLOT_COUNT = 6

local CustomSkills = {}

local function IsAbilityDraftable(name)
    return type(name) == "string"
        and name ~= ""
        and not string.match(name, "^special_bonus")
        and not string.match(name, "^generic_")
        and name ~= "attribute_bonus"
        and name ~= "neutral_upgrade"
end

function GameMode:InitCustomSkills()
    self.CustomSkillsMode = {
        mode = "normal",
        hostPlayerID = nil,
        locked = false,
        started = false,
        picks = {},
        ready = {},
        nativeSkills = {},
    }

    self.CustomSkillsCatalog = LoadKeyValues("scripts/npc/custom_skills_catalog.txt") or {}
    self.CustomSkillsCatalog = self.CustomSkillsCatalog.CustomSkillsCatalog or {}

    CustomGameEventManager:RegisterListener("custom_skills_set_mode", Dynamic_Wrap(GameMode, "OnCustomSkillsSetMode"))
    CustomGameEventManager:RegisterListener("custom_skills_select_ability", Dynamic_Wrap(GameMode, "OnCustomSkillsSelectAbility"))
    CustomGameEventManager:RegisterListener("custom_skills_move_ability", Dynamic_Wrap(GameMode, "OnCustomSkillsMoveAbility"))
    CustomGameEventManager:RegisterListener("custom_skills_set_ready", Dynamic_Wrap(GameMode, "OnCustomSkillsSetReady"))
    CustomGameEventManager:RegisterListener("custom_skills_request_state", Dynamic_Wrap(GameMode, "OnCustomSkillsRequestState"))

    self:PublishCustomSkillsMode()
end

function GameMode:PublishCustomSkillsMode()
    local state = self.CustomSkillsMode
    local payload = {
        mode = state.mode,
        locked = state.locked,
        host_player_id = state.hostPlayerID or -1,
    }
    CustomNetTables:SetTableValue("custom_skills", "mode", payload)
    CustomGameEventManager:Send_ServerToAllClients("custom_skills_mode_update", payload)
end

function GameMode:OnCustomSkillsSetMode(keys)
    local state = self.CustomSkillsMode
    local playerID = keys.PlayerID
    if not state or state.locked or GameRules:State_Get() ~= DOTA_GAMERULES_STATE_CUSTOM_GAME_SETUP then
        return
    end
    if keys.host_privileges ~= 1 and keys.host_privileges ~= true then
        return
    end
    if state.hostPlayerID == nil then
        state.hostPlayerID = playerID
    elseif state.hostPlayerID ~= playerID then
        return
    end

    local requested = keys.mode == "custom" and "custom" or "normal"
    state.mode = requested
    GameRules:SetStrategyTime(requested == "custom" and CUSTOM_SKILLS_PICK_TIME or 10)
    self:PublishCustomSkillsMode()
    print("[CustomSkills] Modo escolhido pelo host: " .. requested)
end

function GameMode:LockCustomSkillsMode()
    local state = self.CustomSkillsMode
    if not state then return end
    state.locked = true
    GameRules:SetStrategyTime(state.mode == "custom" and CUSTOM_SKILLS_PICK_TIME or 10)
    self:PublishCustomSkillsMode()
end

function GameMode:GetCustomSkillsActivePlayerIDs()
    local result = {}
    for playerID = 0, DOTA_MAX_TEAM_PLAYERS - 1 do
        if PlayerResource:IsValidPlayerID(playerID) and not PlayerResource:IsFakeClient(playerID) then
            local hero = PlayerResource:GetSelectedHeroEntity(playerID)
            if hero and not hero:IsNull() and hero:IsRealHero() then
                table.insert(result, playerID)
            end
        end
    end
    return result
end

function GameMode:GetCustomSkillsNativeKit(playerID)
    local hero = PlayerResource:GetSelectedHeroEntity(playerID)
    local kit = {}
    if not hero or hero:IsNull() then return kit end

    for index = 0, 23 do
        local ability = hero:GetAbilityByIndex(index)
        if ability and not ability:IsNull() then
            local name = ability:GetAbilityName()
            if IsAbilityDraftable(name) and self.CustomSkillsCatalog[name] and #kit < CUSTOM_SKILLS_SLOT_COUNT then
                local duplicate = false
                for _, existing in ipairs(kit) do
                    if existing == name then duplicate = true break end
                end
                if not duplicate then table.insert(kit, name) end
            end
        end
    end
    return kit
end

function GameMode:BeginCustomSkillsDraft(attempt)
    local state = self.CustomSkillsMode
    if not state or state.mode ~= "custom" or state.started then return end
    local playerIDs = self:GetCustomSkillsActivePlayerIDs()
    if #playerIDs == 0 and (attempt or 0) < 10 then
        Timers:CreateTimer(0.5, function() self:BeginCustomSkillsDraft((attempt or 0) + 1) end)
        return
    end

    state.started = true
    state.startTime = GameRules:GetGameTime()
    state.picks = {}
    state.ready = {}
    state.nativeSkills = {}
    for _, playerID in ipairs(playerIDs) do
        state.picks[playerID] = {}
        state.ready[playerID] = false
        state.nativeSkills[playerID] = self:GetCustomSkillsNativeKit(playerID)
    end

    local payload = { duration = CUSTOM_SKILLS_PICK_TIME, slots = CUSTOM_SKILLS_SLOT_COUNT }
    CustomNetTables:SetTableValue("custom_skills", "draft", {active = true, duration = CUSTOM_SKILLS_PICK_TIME})
    for _, playerID in ipairs(playerIDs) do
        local player = PlayerResource:GetPlayer(playerID)
        if player then
            CustomGameEventManager:Send_ServerToPlayer(player, "custom_skills_draft_open", payload)
        end
    end
    self:PublishCustomSkillsDraft()

    Timers:CreateTimer(CUSTOM_SKILLS_PICK_TIME, function()
        self:FinalizeCustomSkillsDraft("timeout")
    end)
end

function GameMode:PublishCustomSkillsDraft()
    local state = self.CustomSkillsMode
    local players = {}
    for _, playerID in ipairs(self:GetCustomSkillsActivePlayerIDs()) do
        players[tostring(playerID)] = {
            ready = state.ready[playerID] == true,
            hero = PlayerResource:GetSelectedHeroName(playerID),
            picks = state.picks[playerID] or {},
            nativeSkills = state.nativeSkills[playerID] or {},
        }
    end
    CustomNetTables:SetTableValue("custom_skills", "draft", {
        active = state.started and not state.finished,
        duration = CUSTOM_SKILLS_PICK_TIME,
        players = players,
    })
    CustomGameEventManager:Send_ServerToAllClients("custom_skills_draft_update", {players = players})
end

function GameMode:OnCustomSkillsRequestState(keys)
    local player = PlayerResource:GetPlayer(keys.PlayerID)
    if not player then return end
    self:PublishCustomSkillsMode()
    local state = self.CustomSkillsMode
    if state and state.started then
        local players = {}
        for _, playerID in ipairs(self:GetCustomSkillsActivePlayerIDs()) do
            players[tostring(playerID)] = {
                ready = state.ready[playerID] == true,
                hero = PlayerResource:GetSelectedHeroName(playerID),
                picks = state.picks[playerID] or {},
                nativeSkills = state.nativeSkills[playerID] or {},
            }
        end
        CustomGameEventManager:Send_ServerToPlayer(player, "custom_skills_draft_update", {players = players})
        if state.finished then
            CustomGameEventManager:Send_ServerToPlayer(player, "custom_skills_draft_close", {reason = "state_sync"})
        else
            local remaining = math.max(0, CUSTOM_SKILLS_PICK_TIME - (GameRules:GetGameTime() - (state.startTime or GameRules:GetGameTime())))
            CustomGameEventManager:Send_ServerToPlayer(player, "custom_skills_draft_open", {duration = remaining, slots = CUSTOM_SKILLS_SLOT_COUNT})
        end
    end
end

function GameMode:GetCustomSkillsUseLimit(name)
    local entry = self.CustomSkillsCatalog[name]
    if not entry then return 0 end
    local sourceKinds = string.lower(entry.source_kinds or "")
    if string.find(sourceKinds, "neutral", 1, true) and not string.find(sourceKinds, "hero", 1, true) then
        return 1
    end
    for _, playerID in ipairs(self:GetCustomSkillsActivePlayerIDs()) do
        local hero = PlayerResource:GetSelectedHeroEntity(playerID)
        if hero and not hero:IsNull() and string.find(";" .. (entry.sources or "") .. ";", ";" .. hero:GetUnitName():gsub("^npc_dota_hero_", "") .. ";", 1, true) then
            return 2
        end
    end
    return 1
end

function GameMode:CountCustomSkillPicks(name, exceptPlayerID)
    local total = 0
    local state = self.CustomSkillsMode
    for playerID, picks in pairs(state.picks) do
        if playerID ~= exceptPlayerID then
            local hasPicks = false
            for _, picked in pairs(picks) do
                hasPicks = true
                if picked == name then total = total + 1 end
            end

            -- A player who leaves the draft untouched keeps the original kit.
            -- Reserve those skills so another player cannot exceed the sharing cap.
            if not hasPicks then
                for _, nativeName in ipairs(state.nativeSkills[playerID] or {}) do
                    if nativeName == name then total = total + 1 end
                end
            end
        end
    end
    return total
end

function GameMode:OnCustomSkillsSelectAbility(keys)
    local state = self.CustomSkillsMode
    local playerID = keys.PlayerID
    if not state or not state.started or state.finished or state.ready[playerID] then return end
    local slot = tonumber(keys.slot)
    local name = tostring(keys.ability or "")
    if not slot or slot ~= math.floor(slot) or slot < 1 or slot > CUSTOM_SKILLS_SLOT_COUNT then return end
    state.picks[playerID] = state.picks[playerID] or {}

    if name == "" then
        state.picks[playerID][slot] = nil
        self:PublishCustomSkillsDraft()
        return
    end
    if not self.CustomSkillsCatalog[name] then return end
    for index, picked in pairs(state.picks[playerID]) do
        if index ~= slot and picked == name then return end
    end
    if self:CountCustomSkillPicks(name, playerID) >= self:GetCustomSkillsUseLimit(name) then
        local player = PlayerResource:GetPlayer(playerID)
        if player then CustomGameEventManager:Send_ServerToPlayer(player, "custom_skills_pick_rejected", {ability = name, reason = "unavailable"}) end
        return
    end

    state.picks[playerID][slot] = name
    self:PublishCustomSkillsDraft()
end

function GameMode:OnCustomSkillsMoveAbility(keys)
    local state = self.CustomSkillsMode
    local playerID = keys.PlayerID
    if not state or not state.started then return end
    local from, to = tonumber(keys.from), tonumber(keys.to)
    if not from or not to or from ~= math.floor(from) or to ~= math.floor(to)
        or from < 1 or from > 6 or to < 1 or to > 6 then return end

    if state.finished then
        local loadout = state.loadouts and state.loadouts[playerID]
        if not loadout or not loadout.skills then return end
        if from > #loadout.skills or to > #loadout.skills then return end
        loadout.skills[from], loadout.skills[to] = loadout.skills[to], loadout.skills[from]
        self:ApplyCustomSkillsAbilityOrder(playerID, loadout.skills)
        state.picks[playerID] = {}
        for index, name in ipairs(loadout.skills) do state.picks[playerID][index] = name end
        self:PublishCustomSkillsDraft()
        return
    end

    if state.ready[playerID] then return end
    local picks = state.picks[playerID]
    if not picks then return end
    picks[from], picks[to] = picks[to], picks[from]
    self:PublishCustomSkillsDraft()
end

function GameMode:ApplyCustomSkillsAbilityOrder(playerID, skillNames)
    local hero = PlayerResource:GetSelectedHeroEntity(playerID)
    if not hero or hero:IsNull() then return end
    for index, name in ipairs(skillNames) do
        local ability = hero:FindAbilityByName(name)
        if ability and not ability:IsNull() then
            ability:SetAbilityIndex(index - 1)
        end
    end
end

function GameMode:OnCustomSkillsSetReady(keys)
    local state = self.CustomSkillsMode
    local playerID = keys.PlayerID
    if not state or not state.started or state.finished then return end
    if state.ready[playerID] == nil then return end
    state.ready[playerID] = keys.ready == 1 or keys.ready == true
    self:PublishCustomSkillsDraft()

    for _, activePlayerID in ipairs(self:GetCustomSkillsActivePlayerIDs()) do
        if not state.ready[activePlayerID] then return end
    end
    self:FinalizeCustomSkillsDraft("ready")
end

local function HasPicked(picks, name)
    for _, picked in pairs(picks) do
        if picked == name then return true end
    end
    return false
end

function GameMode:BuildCustomSkillsLoadouts(playerIDs)
    local state = self.CustomSkillsMode
    local result = {}
    table.sort(playerIDs)
    for _, playerID in ipairs(playerIDs) do
        local picks = state.picks[playerID] or {}
        local loadout, used = {}, {}
        for slot = 1, CUSTOM_SKILLS_SLOT_COUNT do
            local name = picks[slot]
            if name and not used[name] then
                table.insert(loadout, name)
                used[name] = true
            end
        end
        result[playerID] = {skills = loadout, customized = #loadout > 0}
    end

    -- Untouched heroes keep their exact kit and reserve those abilities first.
    local usedCounts = {}
    for _, playerID in ipairs(playerIDs) do
        if not result[playerID].customized then
            for _, name in ipairs(state.nativeSkills[playerID] or {}) do
                usedCounts[name] = (usedCounts[name] or 0) + 1
            end
        end
    end

    -- Keep every valid explicit choice in slot order, respecting the final
    -- ownership caps even if two clients submit picks at nearly the same time.
    for _, playerID in ipairs(playerIDs) do
        local record = result[playerID]
        if record.customized then
            local requested = {}
            for slot = 1, CUSTOM_SKILLS_SLOT_COUNT do
                local name = state.picks[playerID][slot]
                if name and not HasPicked(requested, name)
                    and (usedCounts[name] or 0) < self:GetCustomSkillsUseLimit(name) then
                    table.insert(requested, name)
                    usedCounts[name] = (usedCounts[name] or 0) + 1
                end
            end
            record.skills = requested
        end
    end

    -- Fill partial drafts with a randomized subset of that hero's native kit.
    -- The explicitly chosen abilities stay first and retain their chosen order.
    for _, playerID in ipairs(playerIDs) do
        local record = result[playerID]
        if record.customized then
            local candidates = {}
            for _, nativeName in ipairs(state.nativeSkills[playerID] or {}) do
                if not HasPicked(record.skills, nativeName) then
                    table.insert(candidates, nativeName)
                end
            end
            for i = #candidates, 2, -1 do
                local j = RandomInt(1, i)
                candidates[i], candidates[j] = candidates[j], candidates[i]
            end
            for _, nativeName in ipairs(candidates) do
                if #record.skills >= CUSTOM_SKILLS_SLOT_COUNT then break end
                if (usedCounts[nativeName] or 0) < self:GetCustomSkillsUseLimit(nativeName) then
                    table.insert(record.skills, nativeName)
                    usedCounts[nativeName] = (usedCounts[nativeName] or 0) + 1
                end
            end
        end
    end
    return result
end

function GameMode:ApplyCustomSkillsLoadout(playerID, skillNames)
    local hero = PlayerResource:GetSelectedHeroEntity(playerID)
    if not hero or hero:IsNull() then return false end

    local native = self.CustomSkillsMode.nativeSkills[playerID] or {}
    for _, name in ipairs(native) do
        if hero:HasAbility(name) then hero:RemoveAbility(name) end
    end
    for _, name in ipairs(skillNames) do
        local ability = hero:AddAbility(name)
        if ability then
            ability:SetLevel(1)
            ability:SetActivated(true)
        else
            print("[CustomSkills] Não foi possível adicionar " .. name .. " ao herói " .. hero:GetUnitName())
        end
    end
    return true
end

function GameMode:FinalizeCustomSkillsDraft(reason)
    local state = self.CustomSkillsMode
    if not state or not state.started or state.finished then return end
    state.finished = true
    local playerIDs = self:GetCustomSkillsActivePlayerIDs()
    local loadouts = self:BuildCustomSkillsLoadouts(playerIDs)
    state.loadouts = loadouts
    for _, playerID in ipairs(playerIDs) do
        local record = loadouts[playerID]
        if record and record.customized then
            self:ApplyCustomSkillsLoadout(playerID, record.skills)
        elseif record then
            -- Keep an untouched hero exactly as it is, but retain its skill
            -- order so the player can rearrange the native abilities in-game.
            record.skills = state.nativeSkills[playerID] or {}
        end
        state.picks[playerID] = {}
        for index, name in ipairs(record and record.skills or {}) do state.picks[playerID][index] = name end
        if record and record.customized then
            self:ApplyCustomSkillsAbilityOrder(playerID, record.skills)
        end
    end
    self:PublishCustomSkillsDraft()
    CustomNetTables:SetTableValue("custom_skills", "draft", {active = false, reason = reason})
    CustomGameEventManager:Send_ServerToAllClients("custom_skills_draft_close", {reason = reason})
    print("[CustomSkills] Escolha finalizada: " .. tostring(reason))
    GameRules:SetStrategyTime(0)
end

return CustomSkills

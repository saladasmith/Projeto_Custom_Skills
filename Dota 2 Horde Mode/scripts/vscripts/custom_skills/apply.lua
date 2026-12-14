-- Aplica 5 habilidades normais e 1 ultimate ao heroi de um jogador.
-- O mod usa os slots Ability1 a Ability6 (a 6a e a ultimate).
-- Talentos (special_bonus_*) nao sao mexidos.

CUSTOM_SKILLS_SLOT_COUNT = 6

-- Lista de teste (5 normais + ultimate). Sera trocada pela escolha dos jogadores.
CUSTOM_SKILLS_TEST_LIST = {
    "pudge_meat_hook",
    "sven_storm_bolt",
    "crystal_maiden_frostbite",
    "zuus_arc_lightning",
    "axe_berserkers_call",
    "lion_finger_of_death",
}

function GameMode:ApplyCustomSkills(hero, skillNames)
    if not hero or hero:IsNull() then
        print("[CustomSkills] Heroi invalido.")
        return false
    end

    if #skillNames ~= CUSTOM_SKILLS_SLOT_COUNT then
        print("[CustomSkills] A lista precisa ter " .. CUSTOM_SKILLS_SLOT_COUNT .. " habilidades.")
        return false
    end

    -- Guarda os nomes atuais antes de remover, para nao mexer em indices no meio
    local currentNames = {}
    for i = 0, CUSTOM_SKILLS_SLOT_COUNT - 1 do
        local ab = hero:GetAbilityByIndex(i)
        if ab then
            local name = ab:GetAbilityName()
            if not string.find(name, "special_bonus") then
                table.insert(currentNames, name)
            end
        end
    end

    for _, name in ipairs(currentNames) do
        hero:RemoveAbility(name)
    end

    for _, name in ipairs(skillNames) do
        local ab = hero:AddAbility(name)
        if ab then
            ab:SetLevel(1)
        else
            print("[CustomSkills] Falha ao adicionar: " .. name)
        end
    end

    -- Mostra a ordem final dos slots no log, para conferir
    local ordem = {}
    for i = 0, CUSTOM_SKILLS_SLOT_COUNT - 1 do
        local ab = hero:GetAbilityByIndex(i)
        table.insert(ordem, i .. "=" .. (ab and ab:GetAbilityName() or "vazio"))
    end
    print("[CustomSkills] Slots aplicados: " .. table.concat(ordem, " | "))
    return true
end

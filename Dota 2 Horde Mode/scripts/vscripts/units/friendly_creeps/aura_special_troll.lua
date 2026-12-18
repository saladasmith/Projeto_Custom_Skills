if horde_special_troll_health_aura == nil then horde_special_troll_health_aura = class({}) end
if modifier_aura_special_troll == nil then modifier_aura_special_troll = class({}) end
if modifier_aura_special_troll_ally == nil then modifier_aura_special_troll_ally = class({}) end

function horde_special_troll_health_aura:GetIntrinsicModifierName()
    return "modifier_aura_special_troll"
end

function modifier_aura_special_troll:IsHidden() return true end
function modifier_aura_special_troll:IsPurgable() return false end
function modifier_aura_special_troll:RemoveOnDeath() return false end
function modifier_aura_special_troll:GetAttributes() return MODIFIER_ATTRIBUTE_PERMANENT end
function modifier_aura_special_troll:OnCreated()
    if not IsServer() then return end
    self:StartIntervalThink(0.5)
    self:ApplyAuraToNearbyAllies()
end
function modifier_aura_special_troll:OnIntervalThink()
    self:ApplyAuraToNearbyAllies()
end
function modifier_aura_special_troll:ApplyAuraToNearbyAllies()
    if not IsServer() then return end
    local parent = self:GetParent()
    local ability = self:GetAbility()
    if not parent or parent:IsNull() or not ability then return end

    local allies = FindUnitsInRadius(
        parent:GetTeamNumber(), parent:GetAbsOrigin(), nil,
        ability:GetSpecialValueFor("radius"),
        DOTA_UNIT_TARGET_TEAM_FRIENDLY,
        DOTA_UNIT_TARGET_HERO + DOTA_UNIT_TARGET_BASIC,
        DOTA_UNIT_TARGET_FLAG_NONE, FIND_ANY_ORDER, false
    )
    for _, ally in pairs(allies) do
        if ally ~= parent and ally:IsAlive() then
            ally:AddNewModifier(parent, ability, "modifier_aura_special_troll_ally", { duration = 1.25 })
        end
    end
end
function modifier_aura_special_troll:DeclareFunctions()
    return { MODIFIER_PROPERTY_HEALTH_REGEN_CONSTANT, MODIFIER_PROPERTY_MANA_REGEN_CONSTANT }
end
function modifier_aura_special_troll:GetModifierConstantHealthRegen()
    return self:GetAbility():GetSpecialValueFor("hp_regen")
end
function modifier_aura_special_troll:GetModifierConstantManaRegen()
    return self:GetAbility():GetSpecialValueFor("mana_regen")
end

function modifier_aura_special_troll_ally:IsHidden() return false end
function modifier_aura_special_troll_ally:IsDebuff() return false end
function modifier_aura_special_troll_ally:IsPurgable() return false end
function modifier_aura_special_troll_ally:DeclareFunctions()
    return { MODIFIER_PROPERTY_HEALTH_REGEN_CONSTANT, MODIFIER_PROPERTY_MANA_REGEN_CONSTANT }
end
function modifier_aura_special_troll_ally:GetModifierConstantHealthRegen()
    return self:GetAbility():GetSpecialValueFor("hp_regen")
end
function modifier_aura_special_troll_ally:GetModifierConstantManaRegen()
    return self:GetAbility():GetSpecialValueFor("mana_regen")
end
function modifier_aura_special_troll_ally:GetTexture() return "forest_troll_high_priest_mana_aura" end

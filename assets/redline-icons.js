/* Photorealistic DaVinci Redline icon atlas generated from the approved mascot and anatomy reference. */
(() => {
  const zoneIds = new Set([
    'cardio','face','neck','shoulders','shoulders_front','shoulders_side','shoulders_rear',
    'shoulders_bi','shoulders_tri','back','back_lat','back_trap','back_rhomb','back_lower',
    'chest','chest_upper','chest_mid','chest_lower','glutes','glutes_max','glutes_med',
    'glutes_min','hips','hips_quad','hips_ham','hips_add','hips_abd','calves','calves_gastr',
    'calves_soleus','calves_tib','feet','hands','hands_flex','hands_ext','abs','abs_rectus',
    'abs_transv','abs_oblique','core','stretch'
  ]);
  const gearIds = new Set(['none','rope','kb','pullup','bars','rings','trx','band','db','bb','ball','mat','sadhu']);
  const skillIds = new Set(['coord','strength','speed','endurance','flex','power','balance','agility']);
  const legacyE = E;
  E = function redlinePhotoIcon(item) {
    if (!item) return '';
    const id = String(item.id || '');
    const folder = zoneIds.has(id) ? 'zones' : gearIds.has(id) ? 'gears' : skillIds.has(id) ? 'skills' : '';
    if (!folder) return legacyE(item);
    const path = `assets/redline-icons/${folder}/${encodeURIComponent(id)}.webp`;
    return `<img class="ic du95-icon du-redline-icon du-redline-photo du-redline-${folder}" src="${path}" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
  };
})();

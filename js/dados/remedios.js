// Fonte: lista oficial do Ministério da Saúde, atualizada em 31/08/2026.

export const DOENCAS = {
  pressao: 'Pressão alta',
  diabetes: 'Diabetes',
  colesterol: 'Colesterol alto',
  asma: 'Asma',
  rinite: 'Rinite',
  anticoncepcional: 'Anticoncepcional',
  glaucoma: 'Glaucoma',
  osteoporose: 'Osteoporose',
  parkinson: 'Parkinson',
};

// Cada linha: id, nome, doença, doses da lista oficial, marcas conhecidas (conferir na Anvisa) e nota opcional.
const TABELA_REMEDIOS = [
  ['losartana', 'Losartana potássica', 'pressao', ['50 mg'], 'Cozaar, Aradois'],
  ['enalapril', 'Maleato de enalapril', 'pressao', ['10 mg'], 'Renitec'],
  ['captopril', 'Captopril', 'pressao', ['25 mg'], 'Capoten'],
  ['anlodipino', 'Besilato de anlodipino', 'pressao', ['5 mg'], 'Norvasc'],
  ['atenolol', 'Atenolol', 'pressao', ['25 mg'], 'Atenol'],
  ['propranolol', 'Cloridrato de propranolol', 'pressao', ['40 mg'], 'Inderal'],
  ['metoprolol', 'Succinato de metoprolol', 'pressao', ['25 mg'], 'Selozok'],
  ['hidroclorotiazida', 'Hidroclorotiazida', 'pressao', ['25 mg'], 'Clorana'],
  ['furosemida', 'Furosemida', 'pressao', ['40 mg'], 'Lasix'],
  ['espironolactona', 'Espironolactona', 'pressao', ['25 mg'], 'Aldactone'],
  ['metformina', 'Cloridrato de metformina', 'diabetes', ['500 mg', '500 mg de ação prolongada', '850 mg'], 'Glifage, Glifage XR'],
  ['glibenclamida', 'Glibenclamida', 'diabetes', ['5 mg'], 'Daonil'],
  ['dapagliflozina', 'Dapagliflozina', 'diabetes', ['10 mg'], 'Forxiga', 'A lista oficial indica este remédio para diabetes junto com doença do coração. Pergunte ao farmacêutico se vale para você.'],
  ['insulina', 'Insulina humana', 'diabetes', ['100 UI/ml'], 'Novolin N, Humulin N'],
  ['insulina-regular', 'Insulina humana regular', 'diabetes', ['100 UI/ml'], 'Novolin R, Humulin R'],
  ['sinvastatina', 'Sinvastatina', 'colesterol', ['10 mg', '20 mg', '40 mg'], 'Zocor'],
  ['salbutamol', 'Sulfato de salbutamol', 'asma', ['100 mcg', '5 mg'], 'Aerolin'],
  ['beclometasona', 'Dipropionato de beclometasona', 'asma', ['50 mcg', '200 mcg', '250 mcg'], 'Clenil'],
  ['ipratropio', 'Brometo de ipratrópio', 'asma', ['0,02 mg', '0,25 mg'], 'Atrovent'],
  ['budesonida', 'Budesonida', 'rinite', ['32 mcg', '50 mcg'], 'Budecort Aqua, Busonid'],
  ['beclometasona-nasal', 'Dipropionato de beclometasona para o nariz', 'rinite', ['50 mcg por dose'], ''],
  ['etinilestradiol', 'Etinilestradiol + levonorgestrel', 'anticoncepcional', ['0,03 mg + 0,15 mg'], 'Ciclo 21, Microvlar'],
  ['noretisterona', 'Noretisterona', 'anticoncepcional', ['0,35 mg'], 'Micronor, Norestin'],
  ['medroxiprogesterona', 'Acetato de medroxiprogesterona (injeção)', 'anticoncepcional', ['150 mg'], 'Depo-Provera'],
  ['estradiol', 'Valerato de estradiol + enantato de noretisterona (injeção)', 'anticoncepcional', ['5 mg + 50 mg'], 'Mesigyna'],
  ['timolol', 'Maleato de timolol', 'glaucoma', ['2,5 mg', '5 mg'], 'Timoptol'],
  ['alendronato', 'Alendronato de sódio', 'osteoporose', ['70 mg'], 'Fosamax'],
  ['carbidopa', 'Carbidopa + levodopa', 'parkinson', ['25 mg + 250 mg'], 'Sinemet'],
  ['benserazida', 'Cloridrato de benserazida + levodopa', 'parkinson', ['25 mg + 100 mg'], 'Prolopa'],
];

export const REMEDIOS = TABELA_REMEDIOS.map(([id, nome, doenca, doses, marcas, nota]) => ({
  id, nome, doenca, doses, marcas, nota,
}));

export const buscarRemedio = (id) => REMEDIOS.find((remedio) => remedio.id === id);

export const remediosDaDoenca = (doenca) => REMEDIOS.filter((remedio) => remedio.doenca === doenca);

/**
 * Clinical metadata & educational content for all 4 RetinaGuard AI screening classes.
 * Image assets reside in /public/images/ and are served statically by Vite.
 */

export const DISEASE_KEYS = ['Cataract', 'Diabetic Retinopathy', 'Glaucoma', 'Normal'];

export const RISK_LEVELS = {
  LOW: {
    label: 'LOW RISK',
    color: '#0d9488',
    bgClass: 'bg-teal-50 text-teal-800 border-teal-200',
    dotClass: 'bg-teal-500',
    barClass: 'bg-teal-600',
    badgeHex: [13, 148, 136],
  },
  MODERATE: {
    label: 'MODERATE RISK',
    color: '#d97706',
    bgClass: 'bg-amber-50 text-amber-800 border-amber-200',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
    badgeHex: [217, 119, 6],
  },
  HIGH: {
    label: 'HIGH RISK',
    color: '#dc2626',
    bgClass: 'bg-rose-50 text-rose-800 border-rose-200',
    dotClass: 'bg-rose-500',
    barClass: 'bg-rose-600',
    badgeHex: [220, 38, 38],
  },
};

export const DISEASE_GUIDE = {
  Cataract: {
    id: 'cataract',
    name: 'Cataract',
    shortName: 'Cataract',
    riskKey: 'MODERATE',
    image: '/images/fundus-cataract.jpg',
    chartColor: '#f59e0b',
    tagline: 'Progressive clouding of the natural crystalline lens',
    overview:
      'A cataract occurs when proteins inside the eye’s natural lens clump together, gradually clouding vision and diffusing incoming light. On fundus photography, this lens opacity manifests as a milky amber haze, reduced vessel contrast, and blurred optic disc margins.',
    symptoms: [
      'Clouded, hazy, or dim vision that worsens gradually',
      'Increased sensitivity to bright light, headlights, and glare',
      'Halos appearing around light sources, especially at night',
      'Faded or yellowish color perception and frequent prescription changes',
    ],
    causes: [
      'Age-related oxidative changes in crystalline lens proteins',
      'Long-term ultraviolet (UV) sunlight exposure without protection',
      'Diabetes mellitus, smoking, or prolonged corticosteroid use',
      'Prior ocular trauma, inflammation, or congenital predisposition',
    ],
    aiLooksFor: [
      'Diffuse milky veil and lowered high-frequency vessel sharpness',
      'Light scatter flare and muted amber-yellow chromatic shift',
      'Reduced edge contrast along the optic disc and major arcades',
      'Global clarity degradation distinguished from focal macular lesions',
    ],
    nextSteps: [
      'Schedule a comprehensive slit-lamp examination with an ophthalmologist.',
      'Request a visual acuity and glare sensitivity assessment.',
      'Discuss corrective lens updates or minimally invasive phacoemulsification surgery if vision impacts daily life.',
      'Wear UV-blocking sunglasses and optimize lighting for reading tasks.',
    ],
  },
  'Diabetic Retinopathy': {
    id: 'diabetic-retinopathy',
    name: 'Diabetic Retinopathy',
    shortName: 'Diabetic Retinopathy',
    riskKey: 'HIGH',
    image: '/images/fundus-dr.jpg',
    chartColor: '#dc2626',
    tagline: 'Microvascular retinal damage secondary to chronic hyperglycemia',
    overview:
      'Diabetic retinopathy (DR) is a sight-threatening complication of diabetes in which persistently elevated blood glucose damages tiny retinal blood vessels. Early detection is critical because patients often experience zero symptoms until macular edema or proliferative bleeding occurs.',
    symptoms: [
      'Dark floating spots, strings, or cobwebs in the visual field (floaters)',
      'Blurred, fluctuating, or patchy central vision',
      'Impaired color perception or difficulty seeing at night',
      'Often completely asymptomatic in early non-proliferative stages',
    ],
    causes: [
      'Long-standing or poorly controlled Type 1 or Type 2 diabetes',
      'Coexisting hypertension and elevated cholesterol (dyslipidemia)',
      'Elevated HbA1c levels accelerating capillary basement thickening',
      'Pregnancy in individuals with pre-existing diabetes',
    ],
    aiLooksFor: [
      'Bright yellow-white waxy hard exudates clustered near the macula',
      'Punctate microaneurysms and dot-and-blot intraretinal hemorrhages',
      'Pale fluffy cotton-wool spots indicating focal retinal ischemia',
      'Abnormal vascular beading, tortuosity, or neovascular fronds',
    ],
    nextSteps: [
      'Arrange an urgent dilated retinal exam or OCT scan with a retina specialist.',
      'Coordinate tightly with your endocrinologist to optimize HbA1c, blood pressure, and lipid control.',
      'Avoid delaying evaluation — early anti-VEGF therapy or laser photocoagulation prevents severe vision loss.',
      'Adhere to strict 3–12 month retinal monitoring intervals as directed.',
    ],
  },
  Glaucoma: {
    id: 'glaucoma',
    name: 'Glaucoma',
    shortName: 'Glaucoma',
    riskKey: 'HIGH',
    image: '/images/fundus-glaucoma.jpg',
    chartColor: '#7c3aed',
    tagline: 'Progressive optic neuropathy with nerve fiber layer loss',
    overview:
      'Glaucoma is a group of optic nerve disorders commonly associated with elevated intraocular pressure that irreversibly damages retinal ganglion cells. Because peripheral vision loss advances painlessly, fundus screening of the optic disc cup-to-disc ratio is vital.',
    symptoms: [
      'Gradual, painless loss of peripheral (side) vision ("tunnel vision")',
      'Difficulty adapting to dark rooms or low-contrast environments',
      'Subtle missed spots in the visual field during reading or driving',
      'Severe eye pain, nausea, or halos only in acute angle-closure attacks',
    ],
    causes: [
      'Impaired aqueous humor drainage raising intraocular pressure (IOP)',
      'Age over 60 or family history of primary open-angle glaucoma',
      'Thin central corneal thickness or high myopia',
      'Vascular dysregulation, diabetes, or prolonged steroid drops',
    ],
    aiLooksFor: [
      'Enlarged pale optic cup indicating elevated vertical cup-to-disc ratio (CDR)',
      'Thinning or focal notching of the pink neuroretinal rim (ISNT rule violation)',
      'Nasal displacement and sharp bayoneting bends of optic disc vessels',
      'Peripapillary atrophy or retinal nerve fiber layer wedge defects',
    ],
    nextSteps: [
      'Book an urgent ophthalmic workup including Goldmann tonometry (eye pressure) and gonioscopy.',
      'Undergo standard automated perimetry (visual field testing) and RNFL OCT imaging.',
      'Begin prescribed IOP-lowering eye drops or laser trabeculoplasty promptly if confirmed.',
      'Note that first-degree relatives should also receive periodic baseline screenings.',
    ],
  },
  Normal: {
    id: 'normal',
    name: 'Normal / Healthy Retina',
    shortName: 'Normal',
    riskKey: 'LOW',
    image: '/images/fundus-normal.jpg',
    chartColor: '#0d9488',
    tagline: 'Clear media, intact optic disc, and unremarkable retinal vasculature',
    overview:
      'A healthy retinal fundus displays transparent ocular media, a sharply demarcated orange-pink optic disc with a small physiological cup, uniform vascular branching, and a smooth, lesion-free macula with an intact foveal light reflex.',
    symptoms: [
      'Crisp, distortion-free central and peripheral vision',
      'Balanced light adaptation and vivid color perception',
      'No new floaters, flashes, dark shadows, or hazy glare',
      'Routine preventative checks remain essential even without symptoms',
    ],
    causes: [
      'Healthy ocular perfusion, normotensive intraocular pressure, and clear lens',
      'Stable glycemic and cardiovascular health protecting microvessels',
      'Consistent UV protection and ergonomic visual habits',
      'Absence of detected exudative, hemorrhagic, or optic disc pathology',
    ],
    aiLooksFor: [
      'Well-defined optic disc borders with healthy cup-to-disc ratio (< 0.45)',
      'Even, continuous arterioles and venules without beading or hemorrhages',
      'Homogeneous warm orange-red background without yellow exudates',
      'Clear optical media sharpness across the posterior pole',
    ],
    nextSteps: [
      'Continue routine dilated eye exams every 1–2 years (annually if over age 40 or diabetic).',
      'Maintain a balanced diet rich in leafy greens, lutein, zeaxanthin, and omega-3 fatty acids.',
      'Wear UV-400 sunglasses outdoors and follow the 20-20-20 rule during prolonged screen use.',
      'Seek prompt evaluation if you ever notice sudden floaters, flashes, pain, or blurred vision.',
    ],
  },
};

export const SAMPLE_SCANS = [
  {
    id: 'sample-normal',
    label: 'Normal Retina',
    classKey: 'Normal',
    patientName: 'Sample — Healthy Eye',
    age: '34',
    image: '/images/fundus-normal.jpg',
  },
  {
    id: 'sample-dr',
    label: 'Diabetic Retinopathy',
    classKey: 'Diabetic Retinopathy',
    patientName: 'Sample — DR Case',
    age: '58',
    image: '/images/fundus-dr.jpg',
  },
  {
    id: 'sample-glaucoma',
    label: 'Glaucoma',
    classKey: 'Glaucoma',
    patientName: 'Sample — Glaucoma Case',
    age: '64',
    image: '/images/fundus-glaucoma.jpg',
  },
  {
    id: 'sample-cataract',
    label: 'Cataract',
    classKey: 'Cataract',
    patientName: 'Sample — Cataract Case',
    age: '71',
    image: '/images/fundus-cataract.jpg',
  },
];

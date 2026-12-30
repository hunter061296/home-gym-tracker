export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export const TYPE_CONFIG = {
  upper: { label: 'Upper', color: '#185FA5', bg: 'rgba(24,95,165,0.12)', border: 'rgba(24,95,165,0.35)', text: '#60a5fa' },
  lower: { label: 'Lower', color: '#0F6E56', bg: 'rgba(15,110,86,0.12)', border: 'rgba(15,110,86,0.35)', text: '#34d399' },
  push:  { label: 'Push', color: '#A8491F', bg: 'rgba(168,73,31,0.14)', border: 'rgba(168,73,31,0.4)', text: '#fb923c' },
  pull:  { label: 'Pull', color: '#6D3FC0', bg: 'rgba(109,63,192,0.14)', border: 'rgba(109,63,192,0.4)', text: '#a78bfa' },
  legs:  { label: 'Legs', color: '#0E7490', bg: 'rgba(14,116,144,0.14)', border: 'rgba(14,116,144,0.4)', text: '#22d3ee' },
  full:  { label: 'Full body', color: '#B02A5B', bg: 'rgba(176,42,91,0.14)', border: 'rgba(176,42,91,0.4)', text: '#f472b6' },
  custom: { label: 'Other', color: '#57606A', bg: 'rgba(87,96,106,0.18)', border: 'rgba(87,96,106,0.45)', text: '#cbd5e1' },
  rest:  { label: 'Rest',  color: '#888780', bg: 'rgba(136,135,128,0.08)', border: 'rgba(136,135,128,0.2)', text: '#888780' },
}

// Types a routine can have ('rest' is a day without one)
export const ROUTINE_TYPES = Object.keys(TYPE_CONFIG).filter(t => t !== 'rest')
export const typeConfig = (type) => TYPE_CONFIG[type] || TYPE_CONFIG.custom

export const DEFAULT_OVERLOAD = {
  enabled: false,
  type: 'weight_first',
  lastIncreasedWeek: null,
  stallCount: 0,
  weightIncrement: 2.5,
  repIncrement: 1,
  repRangeMin: 6,
  repRangeMax: 12,
}

// Helper to add default progressive overload field to any exercise
const applyOverload = (ex) => ({ ...ex, progressiveOverload: { ...DEFAULT_OVERLOAD } })

// ─── UPPER A ──────────────────────────────────────────────────────────────────

const UPPER_A = [
  {
    id: 'ua1', name: 'Incline Dumbbell Press', search: 'incline dumbbell press',
    sets: 4, reps: '8–10', tip: 'Control the descent — 2-sec lowering on every rep', notes: '',
    yImages: ['Dumbbell_Bench_Press/0.jpg', 'Dumbbell_Bench_Press/1.jpg'],
    target: 'chest', secondaryMuscles: ['shoulders', 'triceps'],
    instructions: [
      'Set bench to ~30–45° incline. Hold a dumbbell in each hand at chest height, palms forward.',
      'Press both dumbbells up until arms are fully extended — keep shoulders packed down.',
      'Lower slowly over 2 seconds until dumbbells are just above your chest.',
      'Keep elbows at roughly 45° from your torso — don\'t flare them.',
      'Drive through your chest to press back up. Squeeze at the top without locking elbows.',
    ],
  },
  {
    id: 'ua2', name: 'Weighted Pull-Ups', search: 'weighted pull ups',
    sets: 4, reps: '6–9', tip: 'Add weight once you can do 9 clean reps', notes: '',
    target: 'lats', secondaryMuscles: ['biceps', 'middle back'],
    instructions: [
      'Attach weight to a dip belt or hold a dumbbell between your feet.',
      'Grip the pull-up bar slightly wider than shoulder-width, palms facing away.',
      'Hang at full extension — dead hang. Keep your shoulders engaged, not relaxed.',
      'Pull yourself up until your chin clears the bar. Lead with your chest, not your chin.',
      'Lower under control to a full dead hang. No kipping or swinging — strict reps only.',
    ],
  },
  {
    id: 'ua3', name: 'Seated Shoulder Press', search: 'seated shoulder press',
    sets: 3, reps: '8–10', tip: 'Lower to ear level each rep — full range of motion', notes: '',
    svgKey: 'shoulderPress',
    yImages: ['Dumbbell_Shoulder_Press/0.jpg', 'Dumbbell_Shoulder_Press/1.jpg'],
    target: 'shoulders', secondaryMuscles: ['triceps', 'traps'],
    instructions: [
      'Sit upright on the bench with back supported. Hold dumbbells at shoulder height, palms forward.',
      'Press both dumbbells overhead until arms are nearly extended — don\'t lock elbows hard.',
      'Lower back to shoulder height — elbows should reach ear level at the bottom.',
      'Keep core braced throughout. Avoid arching your lower back.',
      'Repeat for the target reps with controlled speed on the way down.',
    ],
  },
  {
    id: 'ua4', name: 'Chest-Supported Row', search: 'chest supported row',
    sets: 3, reps: '8–12', tip: 'Squeeze shoulder blades together at the top', notes: '',
    target: 'middle back', secondaryMuscles: ['lats', 'biceps'],
    instructions: [
      'Set an incline bench to ~45°. Lie chest-down on it, holding a dumbbell in each hand, arms hanging straight down.',
      'Keep your chest pressed into the pad throughout — this isolates your back.',
      'Row both dumbbells up toward your hips, driving elbows back past your torso.',
      'Squeeze your shoulder blades together for 1 second at the top.',
      'Lower under control to full arm extension. Don\'t let your shoulders round forward.',
    ],
  },
  {
    id: 'ua5', name: 'Cable Lateral Raise', search: 'cable lateral raise',
    sets: 3, reps: '10–12', tip: 'Lead with elbows, not hands — no swinging', notes: '',
    target: 'shoulders', secondaryMuscles: ['traps'],
    instructions: [
      'Stand beside a cable machine with the pulley at the lowest setting. Grab the handle with the outside hand.',
      'Hold your arm across your body, cable passing in front of you.',
      'With a slight bend in the elbow, raise your arm out to the side until it\'s parallel to the floor.',
      'Lead with your elbow, not your hand. Pause 1 second at the top.',
      'Lower slowly over 2–3 seconds — cables provide constant tension on the way down.',
      'Complete all reps on one side, then face the other direction and switch arms.',
    ],
  },
  {
    id: 'ua6', name: 'Incline Dumbbell Curl', search: 'incline dumbbell curl',
    sets: 3, reps: '10–12', tip: 'Keep upper arms vertical — don\'t let them drift forward', notes: '',
        yImages: ['Alternate_Incline_Dumbbell_Curl/0.jpg', 'Alternate_Incline_Dumbbell_Curl/1.jpg'],
    target: 'biceps', secondaryMuscles: ['forearms'],
    instructions: [
      'Set an incline bench to ~60°. Sit back with a dumbbell in each hand, arms hanging straight down.',
      'Keep your upper arms perpendicular to the floor — don\'t let them swing forward.',
      'Curl both dumbbells up toward your shoulders at the same time, supinating palms at the top.',
      'Squeeze the biceps hard at the top for 1 second.',
      'Lower slowly to full extension — the stretch at the bottom is key for growth.',
    ],
  },
  {
    id: 'ua7', name: 'Cable Tricep Extension', search: 'cable tricep extension',
    sets: 3, reps: '10–12', tip: 'Lock elbows at your sides — only forearms move', notes: '',
    target: 'triceps', secondaryMuscles: [],
    instructions: [
      'Attach a straight bar or rope to a high pulley. Face the cable machine.',
      'Grip the bar/rope and pull down until elbows are at your sides at ~90°.',
      'Lock your elbows against your ribcage — they stay here the whole set.',
      'Press the bar/rope down until arms are fully extended, squeezing triceps at the bottom.',
      'Return slowly to 90° — don\'t let elbows drift forward or flare out.',
    ],
  },
]

// ─── LOWER A ──────────────────────────────────────────────────────────────────

const LOWER_A = [
  {
    id: 'la1', name: 'Barbell RDL', search: 'barbell romanian deadlift',
    sets: 4, reps: '6–10', tip: 'Push hips back — feel the hamstring stretch, not your lower back', notes: '',
    target: 'hamstrings', secondaryMuscles: ['glutes', 'lower back'],
    instructions: [
      'Stand with the barbell in front of you, feet hip-width apart. Deadlift it to standing position.',
      'With a slight bend in your knees, push your hips back — like closing a car door with your glutes.',
      'Lower the bar along your legs, keeping it close to your thighs. Keep your back flat and neutral.',
      'Go down until you feel a strong stretch in your hamstrings — usually just below knee level.',
      'Drive your hips forward to return to standing. Squeeze your glutes at the top. That\'s one rep.',
    ],
  },
  {
    id: 'la2', name: 'Leg Press', search: 'leg press',
    sets: 3, reps: '10–12', tip: 'Don\'t lock knees at the top — keep constant tension', notes: '',
    target: 'quadriceps', secondaryMuscles: ['glutes', 'hamstrings'],
    instructions: [
      'Sit on the leg press machine and place your feet shoulder-width apart on the platform.',
      'Release the safety handles and fully support the weight with your legs at nearly full extension.',
      'Lower the platform by bending your knees to ~90° — don\'t let your lower back curl off the pad.',
      'Drive through your entire foot — not just your toes — to press back up.',
      'Stop just short of locking your knees to keep tension on the quads.',
    ],
  },
  {
    id: 'la3', name: 'Seated Leg Curl', search: 'seated leg curl machine',
    sets: 3, reps: '10–12', tip: 'Squeeze at full contraction — 1-sec hold', notes: '',
    target: 'hamstrings', secondaryMuscles: [],
    instructions: [
      'Sit on the machine with the pad against the back of your lower legs, just above the heels.',
      'Adjust the thigh pad so your legs are at ~90° at the start.',
      'Curl the pad down by pulling your heels toward your glutes — only your lower legs move.',
      'Squeeze your hamstrings hard at full contraction. Hold 1 second.',
      'Return slowly to the starting position — don\'t let the weight slam back down.',
    ],
  },
  {
    id: 'la4', name: 'Barbell Hip Thrust', search: 'barbell hip thrust',
    sets: 3, reps: '10–12', tip: '2-sec squeeze at the top — max glute activation', notes: '',
    target: 'glutes', secondaryMuscles: ['hamstrings'],
    instructions: [
      'Sit on the floor with your upper back against a bench. Place a barbell across your hips (use a pad).',
      'Plant feet flat on the floor, hip-width apart, knees bent at ~90°.',
      'Drive through your heels and thrust your hips upward until your body is in a straight line from shoulders to knees.',
      'Squeeze your glutes as hard as possible for 2 seconds at the top.',
      'Lower your hips slowly — don\'t touch the floor between reps. Keep tension throughout.',
    ],
  },
  {
    id: 'la5', name: 'Calf Raise (Smith Machine)', search: 'smith machine calf raise',
    sets: 3, reps: '15–30', tip: 'Full stretch at the bottom — pause 1-sec at the top', notes: '',
    target: 'calves', secondaryMuscles: [],
    instructions: [
      'Place a small step or plate on the floor under the Smith machine. Set the bar at hip height.',
      'Stand with the balls of your feet on the step, bar resting across your upper back (like a squat position).',
      'Unrack the bar and let your heels drop below the step for a full calf stretch.',
      'Rise up onto your toes as high as possible. Hold 1 second at full contraction.',
      'Lower slowly to the stretched position. Don\'t bounce at the bottom.',
    ],
  },
  {
    id: 'la6', name: 'Hanging Leg Raise', search: 'hanging leg raise',
    sets: 2, reps: '10–12', tip: 'Keep legs straight — raise with your core, not momentum', notes: '',
    yImages: ['Hanging_Leg_Raise/0.jpg', 'Hanging_Leg_Raise/1.jpg'],
    target: 'abdominals', secondaryMuscles: ['hip flexors'],
    instructions: [
      'Hang from a pull-up bar with arms fully extended, body straight down.',
      'Engage your lats and shoulders — don\'t hang passively from your joints.',
      'Keeping your legs as straight as possible, raise them until they\'re parallel to the floor (or higher).',
      'Pause briefly at the top — feel the ab contraction.',
      'Lower your legs under control to the starting position. No swinging.',
    ],
  },
  {
    id: 'la7', name: 'Dumbbell Hammer Curl', search: 'dumbbell hammer curl',
    sets: 2, reps: '10–12', tip: 'Neutral grip — palms face each other the whole time', notes: '',
        yImages: ['Alternate_Hammer_Curl/0.jpg', 'Alternate_Hammer_Curl/1.jpg'],
    target: 'biceps', secondaryMuscles: ['forearms'],
    instructions: [
      'Stand holding a dumbbell in each hand at your sides, palms facing each other (neutral grip).',
      'Keep your upper arms locked against your torso — only your forearms move.',
      'Curl the dumbbells up toward your shoulders while maintaining the neutral grip.',
      'Squeeze your biceps and brachialis at the top. Hold briefly.',
      'Lower slowly to full extension. No swinging — if you need momentum, the weight is too heavy.',
    ],
  },
]

// ─── UPPER B ──────────────────────────────────────────────────────────────────

const UPPER_B = [
  {
    id: 'ub1', name: 'Seated Cable Row', search: 'seated cable row',
    sets: 4, reps: '8–10', tip: 'Pull to your lower sternum — squeeze shoulder blades', notes: '',
    target: 'middle back', secondaryMuscles: ['lats', 'biceps'],
    instructions: [
      'Sit at the cable row station with feet braced on the platform. Grab the handle with arms extended.',
      'Sit tall with a straight back — don\'t round your shoulders forward.',
      'Pull the handle toward your lower sternum, driving your elbows back past your torso.',
      'Squeeze your shoulder blades together at full contraction. Hold 1 second.',
      'Extend your arms forward under control until you feel a stretch in your back. Repeat.',
    ],
  },
  {
    id: 'ub2', name: 'Weighted Pull-Ups', search: 'weighted pull ups',
    sets: 4, reps: '8–12', tip: 'Full dead hang at the bottom — no half reps', notes: '',
    target: 'lats', secondaryMuscles: ['biceps', 'middle back'],
    instructions: [
      'Attach weight to a dip belt. Grip the bar slightly wider than shoulder-width, palms away.',
      'Hang at full extension — let your lats stretch at the bottom.',
      'Pull yourself up until your chin clears the bar. Lead with your chest.',
      'Lower under control to a full dead hang. No kipping.',
      'Adjust weight so you hit failure within the target rep range.',
    ],
  },
  {
    id: 'ub8', name: 'Dumbbell Bench Press', search: 'dumbbell bench press',
    sets: 3, reps: '8–12', tip: 'Shoulder blades pinched back, feet flat on the floor', notes: '',
    yImages: ['Dumbbell_Bench_Press/0.jpg', 'Dumbbell_Bench_Press/1.jpg'],
    target: 'chest', secondaryMuscles: ['shoulders', 'triceps'],
    instructions: [
      'Lie on a flat bench with a dumbbell in each hand at chest height, feet flat on the floor.',
      'Pinch your shoulder blades together and keep them there for the whole set.',
      'Press both dumbbells up until your arms are nearly straight.',
      'Lower over 2 seconds until the dumbbells are level with your chest, elbows about 45° from your body.',
    ],
  },
  {
    id: 'ub3', name: 'Weighted Dips', search: 'weighted dips',
    sets: 4, reps: '8–12', tip: 'Lean forward slightly for more chest involvement', notes: '',
    target: 'triceps', secondaryMuscles: ['chest', 'shoulders'],
    instructions: [
      'Get on the dip bars and support your body weight with arms locked out.',
      'Add weight via a dip belt if needed.',
      'Lean your torso slightly forward — this targets the chest and reduces shoulder stress.',
      'Lower your body by bending your elbows to ~90° (or until shoulders feel comfortable).',
      'Press back up to full extension without locking elbows aggressively.',
      'If you feel shoulder pain, reduce depth or switch to a neutral/assisted dip.',
    ],
  },
  {
    id: 'ub4', name: 'Face Pulls', search: 'face pulls',
    sets: 3, reps: '10–12', tip: 'Pull to your face — externally rotate at the end', notes: '',
    target: 'shoulders', secondaryMuscles: ['traps', 'middle back'],
    instructions: [
      'Set a cable pulley to roughly upper-chest height. Attach a rope handle.',
      'Grip the rope with both hands, palms facing each other. Step back to create tension.',
      'Pull the rope toward your face, separating the ends so your hands move past your ears.',
      'At full contraction, your hands should be behind your head with elbows out to the sides.',
      'Pause and squeeze your rear delts and upper back for 1 second, then return slowly.',
    ],
  },
  {
    id: 'ub5', name: 'Cable Lateral Raise', search: 'cable lateral raise',
    sets: 3, reps: '10–12', tip: 'Same form as Upper A — constant cable tension', notes: '',
    target: 'shoulders', secondaryMuscles: ['traps'],
    instructions: [
      'Stand beside a cable machine with the pulley at the lowest setting. Grab the handle with the outside hand.',
      'Hold your arm across your body with a slight bend in the elbow.',
      'Raise your arm out to the side until parallel to the floor. Lead with your elbow.',
      'Pause 1 second at the top, then lower slowly over 2–3 seconds.',
      'Complete all reps on one side, then switch arms.',
    ],
  },
  {
    id: 'ub6', name: 'Cable Curl', search: 'cable curl',
    sets: 3, reps: '10–12', tip: 'Elbows pinned to sides — constant tension on biceps', notes: '',
    target: 'biceps', secondaryMuscles: ['forearms'],
    instructions: [
      'Attach a straight bar to a low cable pulley. Stand facing the machine, holding the bar with an underhand grip.',
      'Keep your elbows pinned to your ribcage — they don\'t move.',
      'Curl the bar up toward your shoulders, squeezing the biceps at the top.',
      'Lower slowly to full extension — cables provide resistance through the full range.',
      'Don\'t let your elbows drift forward. If they do, the weight is too heavy.',
    ],
  },
  {
    id: 'ub7', name: 'Tricep Pushdown', search: 'tricep pushdown',
    sets: 3, reps: '10–12', tip: 'Lock elbows at the sides — only forearms move', notes: '',
    target: 'triceps', secondaryMuscles: [],
    instructions: [
      'Attach a straight bar or rope to a high cable pulley.',
      'Grip the bar/rope with palms facing down. Set elbows at ~90° locked against your ribcage.',
      'Push the bar/rope down until arms are fully extended, squeezing triceps at the bottom.',
      'Return slowly to 90° — don\'t let the weight pull your arms up.',
      'Keep your wrists straight throughout — don\'t bend them at the bottom.',
    ],
  },
]

// ─── LOWER B ──────────────────────────────────────────────────────────────────

const LOWER_B = [
  {
    id: 'lb1', name: 'Stiff-Legged Dumbbell Deadlift', search: 'stiff leg dumbbell deadlift',
    sets: 3, reps: '10–12', tip: 'Nearly straight legs — all hamstring, no quad', notes: '',
    target: 'hamstrings', secondaryMuscles: ['glutes', 'lower back'],
    instructions: [
      'Stand holding a dumbbell in each hand in front of your thighs, feet hip-width apart.',
      'With only a micro-bend in your knees (nearly straight), push your hips back.',
      'Lower the dumbbells along your legs — keep them close to your thighs.',
      'Go until you feel a deep stretch in your hamstrings, usually around mid-shin level.',
      'Drive your hips forward to return to standing. Keep your back flat throughout.',
    ],
  },
  {
    id: 'lb2', name: 'Goblet Squat (Box Squat Style)', search: 'goblet box squat',
    sets: 3, reps: '10–12', tip: 'Sit back to a box/bench — pause, then drive up', notes: '',
    svgKey: 'gobletSquat',
    yImages: ['Goblet_Squat/0.jpg', 'Goblet_Squat/1.jpg'],
    target: 'quadriceps', secondaryMuscles: ['glutes', 'hamstrings'],
    instructions: [
      'Place a box or bench behind you at parallel or slightly below. Hold a dumbbell vertically at your chest.',
      'Stand with feet shoulder-width apart, toes slightly turned out.',
      'Sit back onto the box — think "sitting into a chair," not dropping straight down.',
      'Pause briefly on the box — no bounce — then drive through your heels to stand.',
      'Keep your chest tall throughout. The pause eliminates stretch reflex and builds explosive strength.',
    ],
  },
  {
    id: 'lb3', name: 'Leg Extension', search: 'leg extension machine',
    sets: 3, reps: '12–15', tip: 'Controlled tempo — avoid hard lockout at the top', notes: '',
    target: 'quadriceps', secondaryMuscles: [],
    instructions: [
      'Sit on the leg extension machine with the pad resting on the front of your lower shins, just above the ankles.',
      'Adjust the back pad so your knees are at ~90° and align with the machine\'s pivot point.',
      'Extend your legs until they\'re nearly straight — stop just short of a hard lockout.',
      'Squeeze your quads at the top for 1 second.',
      'Lower the weight slowly over 2–3 seconds. Controlled eccentrics protect the patellar tendon.',
    ],
  },
  {
    id: 'lb4', name: 'Lying Leg Curl (Machine)', search: 'lying leg curl machine',
    sets: 3, reps: '10–12', tip: 'Curl toward glutes — don\'t let hips lift off the pad', notes: '',
    target: 'hamstrings', secondaryMuscles: ['glutes'],
    instructions: [
      'Lie face down on the lying leg curl machine with the pad against the back of your lower legs.',
      'Position the pad just above your heels, not on your calves.',
      'Keep your hips pressed flat against the pad — don\'t let them lift as you curl.',
      'Pull your heels toward your glutes in a smooth arc until legs are at ~90°.',
      'Squeeze hamstrings at full contraction. Lower slowly to full extension.',
    ],
  },
  {
    id: 'lb5', name: 'Calf Raise (Smith Machine)', search: 'smith machine calf raise',
    sets: 3, reps: '12–25', tip: 'Slow tempo — 2-sec lowering, 1-sec pause at top', notes: '',
    target: 'calves', secondaryMuscles: [],
    instructions: [
      'Stand with the balls of your feet on the step, unrack, and let your heels drop.',
      'Rise up onto your toes as high as possible. Hold 1 second at the top.',
      'Lower slowly over 2 seconds to the full stretch position.',
      'Control the range of motion — no bouncing at the bottom.',
    ],
  },
  {
    id: 'lb6', name: 'Bent-Knee Hip Raise', search: 'bent knee hip raise',
    sets: 3, reps: '10–12', tip: 'Drive through heels — squeeze glutes at the top', notes: '',
    svgKey: 'gluteBridge',
    yImages: ['Bent-Knee_Hip_Raise/0.jpg', 'Bent-Knee_Hip_Raise/1.jpg'],
    target: 'abdominals', secondaryMuscles: ['glutes', 'hamstrings'],
    instructions: [
      'Lie on your back with knees bent, feet flat on the floor hip-width apart. Arms at your sides.',
      'Press your lower back into the floor to engage your core.',
      'Drive through your heels and lift your hips toward the ceiling — squeeze your glutes at the top.',
      'Hold 1 second at full extension — body should form a straight line from shoulders to knees.',
      'Lower slowly, vertebra by vertebra, back to the start. Don\'t just drop your hips.',
    ],
  },
  {
    id: 'lb7', name: 'Tricep Skull Crusher', search: 'dumbbell skull crusher',
    sets: 3, reps: '10–12', tip: 'Keep elbows pointing at the ceiling — don\'t flare', notes: '',
    yImages: ['Decline_Dumbbell_Triceps_Extension/0.jpg', 'Decline_Dumbbell_Triceps_Extension/1.jpg'],
    target: 'triceps', secondaryMuscles: [],
    instructions: [
      'Lie flat on a bench holding a dumbbell in each hand (or one dumbbell with both hands) above your chest.',
      'Lower the dumbbells toward your forehead/ears by bending at the elbows — upper arms stay vertical.',
      'Keep elbows pointing at the ceiling throughout — don\'t let them flare out to the sides.',
      'Go until dumbbells are just past your head or your forearms are past parallel.',
      'Press back up to full extension, squeezing triceps hard at the top.',
    ],
  },
]

// ─── PROGRAM ─────────────────────────────────────────────────────────────────

export const DEFAULT_PROGRAM = {
  routines: {
    'upper-a': { id: 'upper-a', name: 'Upper A', type: 'upper', exercises: UPPER_A.map(applyOverload) },
    'lower-a': { id: 'lower-a', name: 'Lower A', type: 'lower', exercises: LOWER_A.map(applyOverload) },
    'upper-b': { id: 'upper-b', name: 'Upper B', type: 'upper', exercises: UPPER_B.map(applyOverload) },
    'lower-b': { id: 'lower-b', name: 'Lower B', type: 'lower', exercises: LOWER_B.map(applyOverload) },
  },
  schedule: {
    0: 'lower-a',  // Sun
    1: 'upper-a',  // Mon
    2: 'rest',     // Tue
    3: 'lower-b',  // Wed
    4: 'rest',     // Thu
    5: 'upper-b',  // Fri
    6: 'rest',     // Sat
  },
}
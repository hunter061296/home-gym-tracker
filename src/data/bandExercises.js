// Band versions of the main gym movements, for training at home.
const ex = (name, primary, secondary, instructions, requires = ['bands']) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name, equipment: 'bands', requires,
  primaryMuscles: [primary], secondaryMuscles: secondary, instructions, images: [],
})

export default [
  ex('Band Chest Press', 'chest', ['triceps', 'shoulders'], [
    'Loop the band behind your upper back and hold one end in each hand at chest height.',
    'Stand tall with one foot slightly forward and brace your stomach.',
    'Press both hands forward until your arms are straight.',
    'Return slowly until your hands are beside your chest.',
  ]),
  ex('Band Incline Press', 'chest', ['shoulders', 'triceps'], [
    'Stand on the middle of the band with one foot and hold an end in each hand at chest height.',
    'Press up and forward at about 45 degrees until your arms are straight.',
    'Lower slowly back to chest height without letting the band go slack.',
  ]),
  ex('Band Seated Row', 'middle back', ['lats', 'biceps'], [
    'Sit with legs out, knees slightly bent, and loop the band securely around both feet.',
    'Sit tall and hold an end in each hand with arms straight.',
    'Pull your elbows back past your ribs and squeeze your shoulder blades together.',
    'Return slowly until your arms are straight.',
  ]),
  ex('Band Lat Pulldown', 'lats', ['biceps', 'middle back'], [
    'Loop the band over the pull-up bar and check that it is secure.',
    'Kneel below it and hold an end in each hand with arms overhead.',
    'Pull your elbows down to your sides without leaning back.',
    'Let your arms rise slowly to the start.',
  ], ['bands', 'pullup_bar']),
  ex('Band-Assisted Pull-Up', 'lats', ['biceps', 'middle back'], [
    'Loop the band over the pull-up bar and place one knee or foot in it. A heavier band gives more help.',
    'Hang with straight arms and hands just wider than your shoulders.',
    'Pull up until your chin passes the bar.',
    'Lower slowly to a full hang.',
  ], ['bands', 'pullup_bar']),
  ex('Band Biceps Curl', 'biceps', ['forearms'], [
    'Stand on the middle of the band and hold an end in each hand, palms forward.',
    'Keep your elbows by your sides and curl your hands to your shoulders.',
    'Lower slowly until your arms are straight.',
  ]),
  ex('Band Hammer Curl', 'biceps', ['forearms'], [
    'Stand on the middle of the band and hold an end in each hand, palms facing each other.',
    'Keep your elbows still and curl your hands up.',
    'Lower slowly until your arms are straight.',
  ]),
  ex('Band Triceps Pushdown', 'triceps', [], [
    'Loop the band over the pull-up bar and check that it is secure.',
    'Hold the ends with elbows tucked at your sides.',
    'Push down until your arms are straight, then return slowly.',
  ], ['bands', 'pullup_bar']),
  ex('Band Face Pull', 'shoulders', ['middle back', 'traps'], [
    'Loop the band around the pull-up bar or its upright, as close to face height as you can.',
    'Hold the ends with arms straight and step back until the band is tight.',
    'Pull towards your forehead with elbows high and wide.',
    'Pause, then return slowly.',
  ], ['bands', 'pullup_bar']),
  ex('Band Romanian Deadlift', 'hamstrings', ['glutes', 'lower back'], [
    'Stand on the band with feet hip-width apart and hold an end in each hand.',
    'With knees slightly bent, push your hips back and keep your back flat.',
    'Lower until you feel a stretch behind your thighs.',
    'Drive your hips forward to stand tall.',
  ]),
  ex('Band Leg Press', 'quadriceps', ['glutes'], [
    'Lie on your back, loop the band around the soles of both feet, and hold the ends firmly by your hips.',
    'Start with knees bent only as far as is comfortable.',
    'Push your feet away until your legs are almost straight.',
    'Return slowly.',
  ]),
  ex('Band Leg Curl', 'hamstrings', ['calves'], [
    'Anchor the band low on something solid and loop the other end around one ankle.',
    'Lie face down with the band pulling your leg straight.',
    'Curl your heel towards your glutes, then return slowly.',
    'Finish all reps, then switch legs.',
  ]),
  ex('Band Leg Extension', 'quadriceps', [], [
    'Sit on a sturdy chair, anchor the band behind you, and loop it around one ankle.',
    'Straighten your knee under control.',
    'Return slowly. Finish all reps, then switch legs.',
  ]),
  ex('Band Hip Thrust', 'glutes', ['hamstrings'], [
    'Lie on your back with knees bent and the band across your hips, pinned to the floor by your hands.',
    'Push through your heels and lift your hips until your body is straight from shoulders to knees.',
    'Squeeze for one second, then lower slowly.',
  ]),
  ex('Band Pallof Press', 'abdominals', ['shoulders'], [
    'Anchor the band at chest height and stand side-on, holding it at your chest.',
    'Press your hands straight out and resist the pull to twist.',
    'Hold for one second and return. Finish all reps, then switch sides.',
  ]),
]

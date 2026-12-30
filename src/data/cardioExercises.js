const ex = (name, requires, instructions) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name, measure: 'cardio', requires,
  equipment: requires.length ? 'cardio' : 'body weight',
  primaryMuscles: ['cardio'], secondaryMuscles: [], instructions, images: [],
})
const MACHINE = ['cardio']

export default [
  ex('Treadmill Run', MACHINE, ['Warm up at a walk for 3 to 5 minutes.', 'Run at a pace you can hold for the planned time.', 'Finish with 2 to 3 minutes of walking.']),
  ex('Treadmill Incline Walk', MACHINE, ['Set the incline between 5 and 12 percent.', 'Walk briskly without holding the rails.']),
  ex('Stationary Bike', MACHINE, ['Set the seat so your knee stays slightly bent at the bottom.', 'Pedal smoothly at a resistance you can hold.']),
  ex('Elliptical', MACHINE, ['Stand tall and keep your whole foot on the pedal.', 'Push and pull the handles in rhythm with your legs.']),
  ex('Rowing Machine', MACHINE, ['Push with your legs first, then lean back slightly, then pull to your ribs.', 'Return in the reverse order.']),
  ex('Stair Climber', MACHINE, ['Stand tall and rest your hands lightly on the rails.', 'Take full steps at a steady pace.']),
  ex('Outdoor Walk', [], ['Walk at a brisk pace where you can still talk.']),
  ex('Outdoor Run', [], ['Start slowly for 5 minutes, then settle into a steady pace.']),
  ex('Outdoor Cycling', [], ['Ride at a steady effort you can hold for the planned time.']),
  ex('Jump Rope', [], ['Stay on the balls of your feet and make small jumps.', 'Turn the rope with your wrists.']),
]

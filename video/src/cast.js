// The cast. Every head is the user's reference image (cody = short-haired man, longface = long-face man, girl = the girl);
// only clothes, hair colour/style (girls) and props/accessories differ.
const jeans = (c = '#1f2c57') => ({ t: 'jeans', c });
const pants = (c) => ({ t: 'pants', c });
const sneak = (c = '#f3f1ee', c2 = '#7d6bb0', left) => ({ t: 'sneaker', c, c2, left });
const boot = (c = '#6a4426') => ({ t: 'boot', c });
const flat = (c) => ({ t: 'flat', c });

export const CAST = {
  // the lead: always lilac sweater + navy jeans
  cody: { head: 'cody', outfit: { top: { t: 'sweater', c: '#c3a3dc' }, bottom: jeans('#1f2c57'), shoes: sneak('#f3f1ee', '#7d6bb0') } },
  codyGold: { head: 'cody', outfit: { top: { t: 'sweater', c: '#c3a3dc' }, bottom: jeans('#1f2c57'), shoes: { t: 'sneaker', c: '#f2c84a', c2: '#c0392b', sole: '#ffffff' } } },
  codyWet: { head: 'cody', outfit: { top: { t: 'sweater', c: '#a88cc4' }, bottom: jeans('#18224a'), shoes: sneak('#c8c4bc', '#6a5a98') } },
  // family
  grace: { head: 'girl', hair: { color: 'plum', style: 'bun' }, outfit: { top: { t: 'shirt', c: '#f3e6c8', sleeve: 'long' }, bottom: pants('#5b4a7a'), shoes: flat('#c0564a') } },
  graceApron: { head: 'girl', hair: { color: 'plum', style: 'bun' }, outfit: { top: { t: 'shirt', c: '#f3e6c8', sleeve: 'long', apron: '#7fb6a0' }, bottom: pants('#5b4a7a'), shoes: flat('#c0564a') } },
  lily: { head: 'girl', kid: true, hair: { color: 'orange', style: 'pigtails', clip: true }, outfit: { top: { t: 'tee', c: '#f6a51c', pattern: 'stripes', c2: '#fff1c8', overalls: '#5d8fd6' }, bottom: pants('#5d8fd6'), shoes: sneak('#ff6fa0', '#ffffff') } },
  lilyShoes: { head: 'girl', kid: true, hair: { color: 'orange', style: 'pigtails', clip: true }, outfit: { top: { t: 'tee', c: '#f6a51c', pattern: 'stripes', c2: '#fff1c8', overalls: '#5d8fd6' }, bottom: pants('#5d8fd6'), shoes: sneak('#ff6fa0', '#ffffff', '#4cc85a') } },
  marcus: { head: 'longface', acc: ['mustache'], outfit: { top: { t: 'plaid', c: '#a8442e', c2: '#2a1408' }, bottom: pants('#4a4e58'), shoes: boot() } },
  // friends, neighbours, town
  noah: { head: 'longface', acc: ['capBack'], outfit: { top: { t: 'hoodie', c: '#3d8a5a' }, bottom: jeans('#2e3b6a'), shoes: sneak('#ffffff', '#e33') } },
  derek: { head: 'longface', acc: ['flatcap'], outfit: { top: { t: 'robe', c: '#7a6a9a' }, bottom: pants('#3a3440'), shoes: { t: 'flat', c: '#5a3a2a' } } },
  peterson: { head: 'cody', acc: ['glasses', 'mustache', 'spinach'], outfit: { top: { t: 'suit', c: '#6a5a3a', inner: '#f4f0ea', bow: '#c0392b' }, bottom: pants('#5a4a30'), shoes: boot('#3a2416') } },
  helen: { head: 'girl', hair: { color: 'teal', style: 'long' }, outfit: { top: { t: 'blazer', c: '#e86a8a', inner: '#fff4e8' }, bottom: pants('#3a3a4a'), shoes: flat('#2a2a3a') } },
  rachel: { head: 'girl', hair: { color: 'pink', style: 'pony' }, outfit: { top: { t: 'cardigan', c: '#e8c86a', inner: '#ffffff' }, bottom: jeans('#3a4a7a'), shoes: flat('#8a5a3a') } },
  host: { head: 'longface', outfit: { top: { t: 'suit', c: '#2a3a6a', inner: '#ffffff', tie: '#d8433a' }, bottom: pants('#22305a'), shoes: boot('#1a1a22') } },
  producer: { head: 'cody', acc: ['beard', 'headset'], outfit: { top: { t: 'polo', c: '#3a3a44' }, bottom: jeans('#2a2a3a'), shoes: sneak('#2a2a2a', '#888') } },
  oliver: { head: 'longface', acc: ['headset'], outfit: { top: { t: 'suit', c: '#8a3ad8', inner: '#ffffff', bow: '#ffd24a', sparkle: true }, bottom: pants('#5a2a98'), shoes: boot('#1a1a22') } },
  daniel: { head: 'cody', acc: ['securityCap', 'mustache'], outfit: { top: { t: 'uniform', c: '#2a3458' }, bottom: pants('#1a2038'), shoes: boot('#14141a') } },
  elder: { head: 'longface', acc: ['whiteMustache', 'flatcap'], outfit: { top: { t: 'cardigan', c: '#8a7a5a', inner: '#e8e0d0' }, bottom: pants('#5a5048'), shoes: boot('#3a2a1a') } },
  worker: { head: 'longface', acc: ['hardhat'], outfit: { top: { t: 'hivis', c: '#ff8a1a' }, bottom: pants('#2a3040'), shoes: boot('#2a2018') } },
  worker2: { head: 'cody', acc: ['hardhat', 'beard'], outfit: { top: { t: 'hivis', c: '#d8e82a' }, bottom: pants('#2a3040'), shoes: boot('#2a2018') } },
  unhoused: { head: 'longface', acc: ['beanie', 'beard'], outfit: { top: { t: 'coat', c: '#6a5a48', inner: '#8a7a68' }, bottom: pants('#4a4038'), shoes: boot('#3a2a1a') } },
  cryGirl: { head: 'girl', kid: true, hair: { color: 'blue', style: 'braids' }, outfit: { top: { t: 'dress', c: '#ffb0c8' }, bottom: { t: 'none' }, shoes: flat('#d84a6a') } },
  owner: { head: 'girl', hair: { color: 'silver', style: 'curly' }, outfit: { top: { t: 'cardigan', c: '#5a8a9a', inner: '#f0e8d8' }, bottom: pants('#3a3a48'), shoes: flat('#4a3a3a') } },
  // classmates / crowd / audience
  mateA: { head: 'girl', hair: { color: 'blue', style: 'pony' }, outfit: { top: { t: 'hoodie', c: '#ff8a5a' }, bottom: jeans('#2e3b6a'), shoes: sneak() } },
  mateB: { head: 'longface', acc: ['cap'], outfit: { top: { t: 'tee', c: '#4a9ae0', print: 'star' }, bottom: jeans('#2a2a44'), shoes: sneak('#ffffff', '#4a9ae0') } },
  mateC: { head: 'girl', hair: { color: 'green', style: 'highbun' }, outfit: { top: { t: 'tee', c: '#ffd24a', print: 'heart' }, bottom: jeans('#3a4a7a'), shoes: sneak('#ffffff', '#ff6a8a') } },
  mateD: { head: 'cody', acc: ['glasses', 'beanie'], outfit: { top: { t: 'shirt', c: '#7ac0a0' }, bottom: pants('#3a3a4a'), shoes: sneak('#2a2a2a', '#7ac0a0') } },
  fanA: { head: 'girl', hair: { color: 'red', style: 'curly' }, outfit: { top: { t: 'tee', c: '#3ac0c0' }, bottom: jeans('#2a3a6a'), shoes: sneak() } },
  fanB: { head: 'longface', acc: ['sunglasses', 'cap'], outfit: { top: { t: 'tee', c: '#e84a6a' }, bottom: jeans('#2a2a3a'), shoes: sneak() } },
  fanC: { head: 'girl', hair: { color: 'blonde', style: 'headband' }, outfit: { top: { t: 'hoodie', c: '#8a6ae0' }, bottom: jeans('#2a3a6a'), shoes: sneak() } },
  fanD: { head: 'cody', acc: ['cap', 'beard'], outfit: { top: { t: 'polo', c: '#5ab05a' }, bottom: pants('#4a4038'), shoes: sneak() } },
  fanE: { head: 'girl', hair: { color: 'lilac', style: 'long' }, outfit: { top: { t: 'blazer', c: '#3a5ac0', inner: '#fff' }, bottom: pants('#2a2a3a'), shoes: flat('#222') } },
  fanF: { head: 'longface', acc: ['beanie'], outfit: { top: { t: 'coat', c: '#c07a3a', inner: '#f0e0c0' }, bottom: jeans('#2a2a44'), shoes: boot() } },
  fanG: { head: 'girl', hair: { color: 'mint', style: 'bun' }, outfit: { top: { t: 'dress', c: '#f2a0c0' }, bottom: { t: 'none' }, shoes: flat('#c04a6a') } },
  fanH: { head: 'girl', hair: { color: 'copper', style: 'pigtails' }, outfit: { top: { t: 'tee', c: '#ffffff', pattern: 'stripes', c2: '#e84a4a' }, bottom: jeans('#2a3a6a'), shoes: sneak() } },
  kidA: { head: 'girl', kid: true, hair: { color: 'purple', style: 'pony' }, outfit: { top: { t: 'tee', c: '#5ad0a0' }, bottom: { t: 'shorts', c: '#3a4a8a' }, shoes: sneak() } },
};
export const CROWD = ['fanA', 'fanB', 'fanC', 'fanD', 'fanE', 'fanF', 'fanG', 'fanH', 'mateA', 'mateB', 'mateC', 'mateD', 'elder', 'helen', 'rachel', 'owner'];

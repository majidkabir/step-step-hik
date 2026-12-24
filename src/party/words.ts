import type { Kind, Thing } from './rules';
export const GUEST: Record<Kind, [string, string]> = {
  plain: ['Neighbour', 'Two hiccups and he goes. Worth 1.'],
  granny: ['Granny', 'One hiccup is enough for her. Worth 2.'],
  big: ['Big Bo', 'Nobody shoves him. He goes HIK three times before he leaves. Worth 3 each time.'],
  skid: ['Rollo on wheels', 'Shove him and he rolls until he hits someone, who gets two hiccups. Worth 2.'],
  trumpet: ['The trumpeter', 'His HIK shoves the nearest guest in all four directions, however far away. Worth 2.'],
  twin: ['The twins', 'Two guests for one. When one goes, the other hiccups too, wherever she is.'],
  giggler: ['The giggler', 'Worth 2 more every time she goes. All night long.'],
  photo: ['The photographer', 'Flash! Everyone after her in the chain is worth 4 more.'],
  social: ['Brings a friend', 'When she goes, a new neighbour is standing in her place.'],
  waiter: ['The waiter', 'Gives you one more swipe. Worth 3.'],
  baby: ['The baby', 'So loud that it reaches the corners too: all eight around it. Worth 2.'],
  cat: ['The cat', 'Never hiccups. Shove her and she runs. Everyone near where she stops gets two hiccups, and the chain is worth 3 more.'],
  copy: ['The mime', 'Does whatever the guest before him in the chain did. Worth 4.'],
  prof: ['The professor', 'Holds it in. Needs four hiccups, but is worth 15.'],
  dj: ['The DJ', 'If he is eighth or later in a chain, every chain starts 2 higher. All night long.'],
  late: ['Uncle Late', 'Worth his place in the chain. Tenth to go is worth ten.'],
};
export const THING: Record<Thing, [string, string]> = {
  door: ['Open door', 'Three neighbours nobody invited walk into every room.'],
  soap: ['Soapy floor', 'Anyone who is shoved slides two squares, not one.'],
  beam: ['Hard walls', 'Shoved into a wall? That counts as two hiccups.'],
  hat: ['Another hat', 'Every chain starts 3 higher.'],
  lungs: ['Deep breath', "Hik's own HIK reaches the corners too."],
  cake: ['Cake', 'Plain neighbours are worth 2 more.'],
  echo: ['Echo', 'The seventh in a chain makes everybody left hiccup.'],
  bell: ['Doorbell', 'Empty the whole room and that swipe counts four times, not twice.'],
};
export const ROOMS = ['The hall', 'The kitchen', 'The stairs', 'The living room', 'The bathroom', 'The balcony', 'The cellar', 'The garden', "The neighbour's", 'The roof', 'The street', 'Everywhere'];
export const roomName = (n: number): string => ROOMS[n - 1] ?? `Everywhere, again`;
export const wow = (n: number): string => n >= 30 ? 'THE WHOLE STREET' : n >= 22 ? 'CALL THE POLICE' : n >= 16 ? 'UNBELIEVABLE' : n >= 11 ? 'WHAT A MESS' : n >= 7 ? 'BLESS YOU ALL' : n >= 4 ? 'BLESS YOU' : '';

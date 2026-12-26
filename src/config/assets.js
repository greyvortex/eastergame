import cottageOff from '../images/cotage-off.png'
import cottageOn from '../images/cotage-on.png'
import pineMild from '../images/mild-pine.png'
import pineSnowed from '../images/snowed-pine.png'
import christmasRaw from '../images/raw-Xmas.png'
import christmasMild from '../images/mild-Xmas.png'
import christmasSnowed from '../images/snowed-Xmas.png'
import blueClose from '../images/blue-close.png'
import blueOpen from '../images/blue-open.png'
import greenClose from '../images/green-close.png'
import greenOpen from '../images/green-open.png'
import purpleClose from '../images/purple-close.png'
import purpleOpen from '../images/purple-open.png'
import deerSprite from '../images/raindeer-sprite.png'
import eggs from '../images/egg1.png'
import egg1 from '../images/egg1.png'
import egg2 from '../images/egg2.png'
import egg3 from '../images/egg3.png'
import egg4 from '../images/egg4.png'
import egg5 from '../images/egg5.png'
import snowman from '../images/snowman.png'
import music from '../audio/atlasaudio-christmas-635589.mp3'

export const assets = {
  cottage: { off: cottageOff, on: cottageOn },
  pine: { least: pineMild, medium: pineMild, heavy: pineSnowed },
  christmas: { least: christmasRaw, medium: christmasMild, heavy: christmasSnowed },
  gifts: {
    blue: { closed: blueClose, open: blueOpen },
    green: { closed: greenClose, open: greenOpen },
    purple: { closed: purpleClose, open: purpleOpen },
  },
  deer: deerSprite,
  eggs: [egg1, egg2, egg3, egg4, egg5],
  eggPlaceholder: eggs,
  snowman,
  music,
}

// Offline color suggestions for the maker. The editable face box is normalized
// to the image, with (x, y) at its top-left and (w, h) as fractions of the photo.
(() => {
  function thumbnail(image) {
    const w = image?.naturalWidth || image?.width, h = image?.naturalHeight || image?.height;
    if (!(w > 0 && h > 0)) return null;
    const scale = Math.min(1, 224 / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    try {
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      return ctx.getImageData(0, 0, canvas.width, canvas.height);
    } catch {
      // An undecoded or unreadable photo can still use the manual controls.
      return null;
    }
  }

  // Lighting and clothing can fool this warm-tone heuristic, so the maker
  // lets the user adjust the proposed box before taking color samples.
  const warm = (r,g,b) => r > 30 && r > g+2 && r > b+7 && g > b-8 &&
    g > .43*r && b > .22*r && b > .42*g && r-b < 155;

  function locate(image) {
    const photo = thumbnail(image);
    const {width:W, height:H, data} = photo || {width:1, height:1};
    const h = Math.min(.38, .62*W/H), w = .8*h*H/W;
    let box = {x:(1-w)/2, y:.33-h/2, w, h};
    if (!photo) return box;

    // Find connected patches in the thumbnail, favoring compact upright
    // shapes near the upper center. Hands and wide background patches lose.
    const mask = new Uint8Array(W*H), queue = new Int32Array(W*H);
    const contrast = (a,b) => Math.max(Math.abs(data[a]-data[b]),
      Math.abs(data[a+1]-data[b+1]), Math.abs(data[a+2]-data[b+2]));
    for (let i = 0; i < mask.length; i++) {
      const p = i*4;
      // Ignore a plain wall or backdrop that spans both sides of this row.
      const left = (i-i%W)*4, right = left + (W-1)*4;
      if (data[left+3] && data[right+3] && contrast(p,left) < 14 && contrast(p,right) < 14) continue;
      mask[i] = data[p+3] >= 160 && warm(data[p], data[p+1], data[p+2]);
    }
    function visit(i, from) {
      // Stop at sharp boundaries, such as a hairline or collar.
      if (mask[i] && contrast(4*i,4*from) < 34) { mask[i] = 0; queue[count++] = i; }
    }
    let best = 0, count;
    for (let seed = 0; seed < mask.length; seed++) {
      if (!mask[seed]) continue;
      count = 0;
      visit(seed, seed);
      let x0=W, x1=0, y0=H, y1=0;
      for (let k = 0; k < count; k++) {
        const i = queue[k], x = i%W, y = Math.floor(i/W);
        x0=Math.min(x0,x); x1=Math.max(x1,x+1);
        y0=Math.min(y0,y); y1=Math.max(y1,y+1);
        if (x) visit(i-1, i);
        if (x+1 < W) visit(i+1, i);
        if (y) visit(i-W, i);
        if (y+1 < H) visit(i+W, i);
      }
      const width=x1-x0, height=y1-y0, aspect=width/height;
      const cx=(x0+x1)/(2*W), cy=(y0+y1)/(2*H);
      if (count < 16 || width > .92*W || height > .9*H || cy > .65 ||
          aspect < .36 || aspect > 1.45 || count < .32*width*height) continue;
      const score = Math.sqrt(count) * (1-Math.abs(cx-.5)) * (1-Math.abs(cy-.32)) /
        (1 + Math.abs(aspect-.78));
      if (score <= best) continue;
      best = score;
      // Limit the box if a visible neck is connected to the cheeks.
      const faceHeight = Math.min(height, width*1.45);
      const x = Math.max(0, x0-.055*width), y = Math.max(0, y0-.1*faceHeight);
      box = {x:x/W, y:y/H, w:(Math.min(W,x1+.055*width)-x)/W,
        h:(Math.min(H,y0+1.05*faceHeight)-y)/H};
    }
    return box;
  }

  function colors(image, box) {
    const photo = thumbnail(image);
    if (!photo || !box || !(box.w > 0 && box.h > 0)) return {};
    const {width:W, height:H, data} = photo;
    const x = (box.x+box.w/2)*W, y = box.y*H, w = box.w*W, h = box.h*H;
    const similar = (a,b) => a && b && a.every((v,i) => Math.abs(v-b[i]) < 18);
    const result = {};

    // Channel medians reduce the influence of small highlights, eyes and seams.
    function sample(left, right, top, bottom, accept) {
      const channels = [[],[],[]];
      for (let j=Math.max(0,Math.floor(top)); j<Math.min(H,bottom); j++) {
        for (let i=Math.max(0,Math.floor(left)); i<Math.min(W,right); i++) {
          const p = 4*(j*W+i);
          if (data[p+3] < 160 || (accept && !accept(data[p], data[p+1], data[p+2]))) continue;
          for (let c=0; c<3; c++) channels[c].push(data[p+c]);
        }
      }
      if (channels[0].length < 4) return null;
      return channels.map(values => values.sort((a,b) => a-b)[Math.floor(values.length/2)]);
    }

    function suggest(key, halfWidth, start, end, accept) {
      const top = y+start*h, bottom = y+end*h;
      const rgb = sample(x-halfWidth*w, x+halfWidth*w, top, bottom, accept);
      if (!rgb) return null;
      // Skip uniform backgrounds and areas outside a cropped portrait.
      if (similar(rgb, sample(0,.04*W,top,bottom)) &&
          similar(rgb, sample(.96*W,W,top,bottom))) return null;
      result[key] = '#' + rgb.map(v => v.toString(16).padStart(2,'0')).join('');
      return rgb;
    }

    const skin = suggest('skin', .29, .35, .72, warm);
    const distinct = (r,g,b) => !similar(skin, [r,g,b]);
    suggest('hair', .34, -.09, .14, distinct);
    suggest('top', .37, 1.38, 2.08, distinct);
    suggest('pants', .43, 3.95, 4.85, distinct);
    return result;
  }

  // Use the median for each channel to limit the effect of a single
  // badly lit photo. With two samples, use their midpoint.
  function combine(samples) {
    const palette = {};
    for (const key of ['skin','hair','top','pants']) {
      const values = samples.map(sample => sample[key]).filter(Boolean);
      if (!values.length) continue;
      palette[key] = '#' + [1,3,5].map(i => {
        const channel = values.map(value => parseInt(value.slice(i,i+2),16)).sort((a,b)=>a-b);
        const mid = (channel.length-1)/2;
        const value = Math.round((channel[Math.floor(mid)]+channel[Math.ceil(mid)])/2);
        return value.toString(16).padStart(2,'0');
      }).join('');
    }
    return palette;
  }
  window.MisoSample = {locate, colors, combine};
})();

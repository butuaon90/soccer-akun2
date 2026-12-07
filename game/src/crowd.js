// The beach crowd: holidaymakers on striped towels under umbrellas along
// the near touchline, who leap and wave when a goal goes in.

const TOWEL_COLOURS = ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#f78c6b', '#9b5de5'];
const UMBRELLA_COLOURS = ['#ff5964', '#ffe74c', '#35a7ff', '#ff9f1c', '#2ec4b6'];

export function createBeachCrowd() {
  const people = [];
  let seed = 1234567;
  const next = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 46; i++) {
    people.push({
      x: 26 + i * 27 + next() * 12,
      row: i % 2,
      towel: TOWEL_COLOURS[i % TOWEL_COLOURS.length],
      shirt: TOWEL_COLOURS[(i * 3 + 1) % TOWEL_COLOURS.length],
      skin: ['#f2c79b', '#d99a63', '#a96b3f', '#7c4a2d'][i % 4],
      phase: next() * Math.PI * 2,
      umbrella: i % 5 === 0 ? UMBRELLA_COLOURS[(i / 5) % UMBRELLA_COLOURS.length] : '',
    });
  }
  return people;
}

export function drawBeachCrowd(ctx, crowd, time, excitement) {
  for (const person of crowd) {
    const baseY = person.row === 0 ? 652 : 690;
    const bounce = Math.abs(Math.sin(time * (2.2 + excitement * 5) + person.phase)) *
      (1.5 + excitement * 13);
    // Striped towel.
    ctx.fillStyle = person.towel;
    roundRect(ctx, person.x - 13, baseY + 8, 27, 17, 3);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.fillRect(person.x - 13, baseY + 13, 27, 3);
    ctx.fillRect(person.x - 13, baseY + 20, 27, 3);
    // Body and head, arms up when excited.
    const bodyY = baseY - bounce;
    ctx.strokeStyle = person.skin;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (excitement > 0.45) {
      ctx.moveTo(person.x - 4, bodyY + 2);
      ctx.lineTo(person.x - 11, bodyY - 10);
      ctx.moveTo(person.x + 4, bodyY + 2);
      ctx.lineTo(person.x + 11, bodyY - 10);
    } else {
      ctx.moveTo(person.x - 4, bodyY + 2);
      ctx.lineTo(person.x - 9, bodyY + 9);
      ctx.moveTo(person.x + 4, bodyY + 2);
      ctx.lineTo(person.x + 9, bodyY + 9);
    }
    ctx.stroke();
    ctx.fillStyle = person.shirt;
    roundRect(ctx, person.x - 6, bodyY - 2, 12, 13, 4);
    ctx.fill();
    ctx.fillStyle = person.skin;
    ctx.beginPath();
    ctx.arc(person.x, bodyY - 8, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(30,20,14,0.9)';
    ctx.beginPath();
    ctx.arc(person.x, bodyY - 10.5, 5.2, Math.PI, Math.PI * 2);
    ctx.fill();
    if (person.umbrella) drawUmbrella(ctx, person.x + 17, baseY + 16, person.umbrella);
  }
}

function drawUmbrella(ctx, x, y, colour) {
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + 3, y - 34);
  ctx.stroke();
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(x - 24, y - 32);
  ctx.quadraticCurveTo(x + 3, y - 56, x + 30, y - 32);
  ctx.quadraticCurveTo(x + 16, y - 38, x + 3, y - 32);
  ctx.quadraticCurveTo(x - 10, y - 38, x - 24, y - 32);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.moveTo(x + 3, y - 50);
  ctx.lineTo(x + 14, y - 34);
  ctx.lineTo(x - 8, y - 34);
  ctx.closePath();
  ctx.fill();
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

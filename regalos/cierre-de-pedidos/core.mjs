const DAY = 86_400_000;
const WEEK = [1,2,3,4,5];
const LIMIT = 120;

function index(value) {
  if (typeof value !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) throw new RangeError('Usa una fecha válida.');
  const n=Date.parse(value+'T00:00:00Z') / DAY;
  if (!Number.isFinite(n) || iso(n)!==value) throw new RangeError('Usa una fecha válida.');
  return n;
}
function iso(n) { return new Date(n*DAY).toISOString().slice(0,10); }
function integer(value,min,max) {
  if(!Number.isInteger(value)||value<min||value>max) throw new RangeError('Revisa los plazos, minutos y cantidades.');
  return value;
}
function schedule(week,closed) {
  if(!Array.isArray(week)||!week.length||week.length>7||week.some(x=>!Number.isInteger(x)||x<0||x>6)||
    !Array.isArray(closed)||closed.length>LIMIT) throw new RangeError('Define días de operación.');
  const blocked=new Set(closed.map(index));
  return n=>week.includes(((n+4)%7+7)%7)&&!blocked.has(n);
}
function rewind(n, steps, open) {
  let left=steps;
  for(let d=n;d>=n-365;d--) {
    if(!open(d)) continue;
    if(left===0) return d;
    left--;
  }
  return null;
}

export function planBatch({
  today, target, mode='envio', units, minutes, daily, transit=0, cushion=0, approvals=0, splittable=false,
  productionDays=WEEK, carrierDays=WEEK, productionClosed=[], carrierClosed=[], occupied={},
}) {
  const start=index(today), end=index(target);
  if(end<start||end>start+LIMIT) throw new RangeError('Elige una entrega dentro de los próximos 120 días.');
  if(!['envio','retiro'].includes(mode)) throw new RangeError('Elige envío o retiro.');
  integer(units,1,500);integer(minutes,1,720);integer(daily,1,720);
  integer(approvals,0,30);integer(transit,0,30);integer(cushion,0,30);
  if (typeof splittable!=='boolean') throw new RangeError('Indica si una unidad se puede repartir en varios días.');
  const canMake=schedule(productionDays,productionClosed);
  const canShip=mode==='retiro'?canMake:schedule(carrierDays,carrierClosed);
  const handoff=rewind(end,mode==='retiro'?0:transit+cushion,canShip);
  const remaining=Object.create(null);
  if(!occupied||typeof occupied!=='object'||Array.isArray(occupied)||Object.keys(occupied).length>LIMIT) throw new RangeError('Revisa la carga reservada.');
  for(const [date,work] of Object.entries(occupied)) remaining[index(date)]=integer(work,0,daily);
  const usable=free=>splittable?free:Math.floor(free/minutes)*minutes;
  let needed=units*minutes;
  let capacity=0;
  const timeline=[];
  let firstWork=null;
  // Finish production before the day of pickup/handoff. Same-day handoff is not assumed.
  for(let d=(handoff??start)-1;d>=start;d--){
    if(!canMake(d))continue;
    const minutesLeft=daily-(remaining[d]??0);
    const available=usable(minutesLeft);
    capacity+=available;
    const assigned=Math.min(available,needed);
    if(assigned){
      timeline.push({date:iso(d),assigned,freeBefore:minutesLeft,booked:remaining[d]??0});
      needed-=assigned;
      firstWork=d;
    }
  }
  const close=firstWork===null||needed?null:rewind(firstWork,approvals,canMake);
  const open=close!==null&&close>=start;
  const approvedFrom=(() => {
    // Earliest production after approvals from today's order, inclusive when there is no wait.
    let count=0;
    for(let d=start;d<=end;d++)if(canMake(d)){if(count++===approvals)return d;}
    return null;
  })();
  let bookableToday=0;
  if(approvedFrom!==null&&handoff!==null)for(let d=approvedFrom;d<handoff;d++)if(canMake(d))bookableToday+=usable(daily-(remaining[d]??0));
  return {
    state:open?'planificable':needed?'sin-capacidad':'fuera-de-plazo',
    cutoff:open?iso(close):null,
    handoff:handoff!==null&&handoff>=start?iso(handoff):null,
    pickupNeedsAgreement:mode==='retiro'&&handoff!==null&&handoff>=start&&handoff<end,
    production:open?timeline.reverse():[],
    availableUnits:Math.floor(bookableToday/minutes),
    unallocatedMinutes:Math.max(0,units*minutes-bookableToday),
    manufacturingCapacity:capacity,
  };
}

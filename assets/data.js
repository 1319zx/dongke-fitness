/* 动刻 DONGKE · 内容数据层
 * 所有训练内容均为一般性健身参考，不构成医疗建议。
 */
(function (root) {
  'use strict';

  var EXERCISES = {
    /* ---------- 动态热身 ---------- */
    march_in_place: {
      name: '原地踏步', en: 'MARCH IN PLACE', category: 'warmup', focus: ['全身'],
      equipment: 'none', intensity: 1, met: 4.5, icon: 'run', theme: 'amber',
      defaultWork: 35, defaultRest: 10,
      summary: '轻轻抬膝摆臂，让心率和体温慢慢升起来。',
      steps: ['双脚与髋同宽站立，核心微收，目视前方。', '左右交替抬膝至髋部高度，手臂自然前后摆动。', '前脚掌轻柔落地，保持能说短句的呼吸节奏。'],
      cue: '抬膝时想象头顶有一根线把你向上提。', mistake: '含胸驼背、落地过重。'
    },
    shoulder_circles: {
      name: '肩关节环绕', en: 'SHOULDER CIRCLES', category: 'warmup', focus: ['肩颈', '上肢'],
      equipment: 'none', intensity: 1, met: 2.5, icon: 'stretch', theme: 'sky',
      defaultWork: 30, defaultRest: 5,
      summary: '唤醒肩胛周围的小肌群，为上肢动作做准备。',
      steps: ['双脚分开站立，双臂向两侧平举。', '以肩为轴，小幅度向前画圈 10 次。', '再向后画圈 10 次，动作缓慢均匀。'],
      cue: '肩膀远离耳朵，圈不必画得太大。', mistake: '耸肩、甩动手臂借力。'
    },
    arm_swings: {
      name: '手臂前后摆', en: 'ARM SWINGS', category: 'warmup', focus: ['肩颈', '上肢'],
      equipment: 'none', intensity: 1, met: 3.0, icon: 'stretch', theme: 'sky',
      defaultWork: 30, defaultRest: 5,
      summary: '打开胸腔与肩关节，让上半身进入运动状态。',
      steps: ['双脚与肩同宽，膝盖微屈。', '双臂放松，同时向前、向后自然摆动。', '幅度逐渐加大，保持躯干稳定不晃动。'],
      cue: '用肩膀带动手臂，不是单纯甩手腕。', mistake: '腰部过度前后晃动。'
    },
    hip_circles: {
      name: '髋关节环绕', en: 'HIP CIRCLES', category: 'warmup', focus: ['臀腿'],
      equipment: 'none', intensity: 1, met: 3.0, icon: 'stretch', theme: 'amber',
      defaultWork: 30, defaultRest: 5,
      summary: '润滑髋关节，让深蹲和弓步更顺畅。',
      steps: ['双手叉腰，双脚略宽于肩，膝盖微屈。', '骨盆顺时针缓慢画圈 8 次。', '再逆时针画圈 8 次，脚步保持稳定。'],
      cue: '画圈幅度小而可控，腹部保持收紧。', mistake: '动作过快，膝盖跟着乱晃。'
    },
    leg_swings: {
      name: '站姿摆腿', en: 'LEG SWINGS', category: 'warmup', focus: ['臀腿'],
      equipment: 'none', intensity: 1, met: 3.5, icon: 'stretch', theme: 'amber',
      defaultWork: 30, defaultRest: 5,
      summary: '动态打开大腿后侧与髋部，不追求拉伸极限。',
      steps: ['侧身单手扶墙，稳定身体重心。', '外侧腿放松，前后自然摆动 12 次。', '换另一条腿，同样前后摆动 12 次。'],
      cue: '核心收紧，摆腿高度由自己舒服的范围决定。', mistake: '弓背塌腰去追求抬腿高度。'
    },
    cat_cow: {
      name: '猫牛式', en: 'CAT–COW', category: 'warmup', focus: ['背部', '核心'],
      equipment: 'mat', intensity: 1, met: 2.8, icon: 'yoga', theme: 'mint',
      defaultWork: 40, defaultRest: 5,
      summary: '跟随呼吸活动脊柱，把僵硬的后背慢慢舒展开。',
      steps: ['四足跪姿，双手在肩正下方，双膝在髋正下方。', '吸气时抬头、延展胸口，腹部轻轻下沉。', '呼气时含胸拱背，眼睛看向肚脐，交替进行。'],
      cue: '动作跟着呼吸走，像波浪一样一节节滚动脊柱。', mistake: '只动脖子，腰椎没有参与。'
    },
    side_bend: {
      name: '站姿体侧屈', en: 'STANDING SIDE BEND', category: 'warmup', focus: ['肩颈', '背部'],
      equipment: 'none', intensity: 1, met: 2.5, icon: 'stretch', theme: 'mint',
      defaultWork: 30, defaultRest: 5,
      summary: '拉开侧腰和背部，让长时间久坐的躯干松一口气。',
      steps: ['双脚与肩同宽，右手自然下垂，左臂越过头顶向上延伸。', '身体缓慢向右侧弯曲，感受左侧腰背被拉长。', '停留一个呼吸后回正，换另一侧，左右交替。'],
      cue: '身体像在同一面墙内弯曲，不要向前倒。', mistake: '憋气、扭转身体或用力过猛。'
    },

    /* ---------- 燃脂 / 心肺 ---------- */
    jog_in_place: {
      name: '原地慢跑', en: 'JOG IN PLACE', category: 'cardio', focus: ['全身'],
      equipment: 'none', intensity: 1, met: 5.5, icon: 'run', theme: 'sky',
      defaultWork: 40, defaultRest: 15,
      summary: '最省空间的温和有氧，把心肺温和地叫醒。',
      steps: ['双脚与髋同宽，双臂屈肘放在身体两侧。', '原地交替抬脚，前脚掌先落地。', '保持上身直立，用能说短句的节奏呼吸。'],
      cue: '膝盖始终微屈，注意力放在轻盈的落地上。', mistake: '跺脚过重，或者身体向后仰。'
    },
    jumping_jack: {
      name: '开合跳', en: 'JUMPING JACK', category: 'cardio', focus: ['全身'],
      equipment: 'none', intensity: 2, met: 7.5, icon: 'jump', theme: 'coral',
      defaultWork: 35, defaultRest: 15,
      summary: '全身参与的基础燃脂动作，快速提升心率。',
      steps: ['双脚并拢站立，双臂垂于身体两侧。', '轻跳的同时双脚向两侧打开，双臂经体侧举过头顶。', '再次轻跳收回双脚和手臂，连续进行。'],
      cue: '落地用前脚掌缓冲，膝盖对准脚尖方向。', mistake: '落地时膝盖内扣、脚跟重砸地面。'
    },
    high_knees: {
      name: '高抬腿', en: 'HIGH KNEES', category: 'cardio', focus: ['全身', '臀腿'],
      equipment: 'none', intensity: 2, met: 8.0, icon: 'run', theme: 'coral',
      defaultWork: 30, defaultRest: 20,
      summary: '比原地慢跑更燃的心肺动作，顺便练到髋屈肌与核心。',
      steps: ['双脚与髋同宽站立，双手放在身前约腰高。', '交替快速抬膝，让膝盖尽量触碰掌心。', '保持腹部收紧，用前脚掌轻快落地。'],
      cue: '用腹部发力提膝，不要弓背去够手。', mistake: '身体后仰、步子越来越拖沓。'
    },
    mountain_climbers: {
      name: '登山跑', en: 'MOUNTAIN CLIMBERS', category: 'cardio', focus: ['核心', '全身'],
      equipment: 'mat', intensity: 2, met: 8.0, icon: 'core', theme: 'coral',
      defaultWork: 30, defaultRest: 20,
      summary: '在支撑姿势里快速交替提膝，燃脂的同时稳住核心。',
      steps: ['从高位平板姿势开始，双手在肩正下方。', '交替将左右膝盖快速拉向胸口。', '臀部保持与肩大致同高，不要上下弹动。'],
      cue: '想象背上放着一杯水，别让它洒出来。', mistake: '臀部翘得过高，或手腕塌陷。'
    },
    shadow_boxing: {
      name: '活力出拳', en: 'SHADOW BOXING', category: 'cardio', focus: ['上肢', '全身'],
      equipment: 'none', intensity: 1, met: 6.0, icon: 'boxing', theme: 'amber',
      defaultWork: 40, defaultRest: 15,
      summary: '用轻快出拳释放压力，对膝踝非常友好。',
      steps: ['双脚前后开立，膝盖微屈，双手握虚拳护在下巴两侧。', '左右手交替向前直拳，出拳时转动髋部与肩膀。', '每 10 次收回护架，保持呼吸均匀。'],
      cue: '力量从脚下传上来，拳头只是最后一下。', mistake: '只甩手臂，腰部完全不动。'
    },
    skater: {
      name: '滑冰步', en: 'SKATER STEP', category: 'cardio', focus: ['臀腿', '全身'],
      equipment: 'none', intensity: 2, met: 7.8, icon: 'jump', theme: 'coral',
      defaultWork: 35, defaultRest: 20,
      summary: '像滑冰一样左右跨跳，练到臀外侧和下肢稳定。',
      steps: ['站立后重心移向右腿，屈膝把臀部向后推。', '左腿向身体后方斜向点地，同时双臂自然摆动。', '蹬地换到左腿，左右交替，像滑冰一样流畅。'],
      cue: '落地时先稳住膝盖，再换边，不必跳得太远。', mistake: '膝盖内扣或落地时膝盖锁死。'
    },
    jump_rope: {
      name: '无绳跳绳', en: 'VIRTUAL JUMP ROPE', category: 'cardio', focus: ['全身'],
      equipment: 'none', intensity: 1, met: 7.0, icon: 'jump', theme: 'sky',
      defaultWork: 40, defaultRest: 15,
      summary: '没有绳子也能跳，用手腕画圈找回轻快节奏。',
      steps: ['双脚并拢，手肘微屈放在身体两侧。', '手腕画小圈，同时用前脚掌轻轻小跳。', '保持膝盖柔软，落地几乎没有声音。'],
      cue: '跳得低一点、快一点，用手腕而不是手臂转圈。', mistake: '跳得太高，膝盖和脚踝承受不必要冲击。'
    },
    burpee: {
      name: '波比跳', en: 'BURPEE', category: 'cardio', focus: ['全身'],
      equipment: 'none', intensity: 3, met: 9.5, icon: 'flame', theme: 'coral',
      defaultWork: 25, defaultRest: 30,
      summary: '全身爆发力动作，短时间内把心率推到高位。',
      steps: ['站立，下蹲双手撑地，手掌在肩膀正下方。', '双脚向后跳成平板支撑，再跳回双手附近。', '站起并向上轻跳，双手过头，落地缓冲后重复。'],
      cue: '累的时候把跳跃改成后撤步，动作质量优先。', mistake: '塌腰、憋气，或落地时膝盖内扣。'
    },
    jump_squat: {
      name: '深蹲跳', en: 'JUMP SQUAT', category: 'cardio', focus: ['臀腿', '全身'],
      equipment: 'none', intensity: 3, met: 9.0, icon: 'jump', theme: 'coral',
      defaultWork: 25, defaultRest: 30,
      summary: '把深蹲加上爆发力，练臀腿也练心肺。',
      steps: ['双脚略宽于肩，屈髋屈膝下蹲，双臂向后摆。', '双腿发力向上跳起，身体自然伸展。', '前脚掌先落地，顺势下蹲缓冲，再开始下一次。'],
      cue: '每一次落地都要安静，膝盖对准第二、三脚趾。', mistake: '落地时腿伸得笔直，或膝盖向内夹。'
    },
    treadmill_incline: {
      name: '跑步机坡度走', en: 'INCLINE TREADMILL WALK', category: 'cardio', focus: ['臀腿', '全身'],
      equipment: 'gym', intensity: 2, met: 6.5, icon: 'run', theme: 'sky',
      defaultWork: 50, defaultRest: 15,
      summary: '把坡度调高、速度放稳，低冲击地提升心率。',
      steps: ['选择 6%–10% 的坡度，速度调到自己能说短句的程度。', '目视前方，手臂自然摆动，不要一直扶着把手。', '脚跟到前脚掌顺畅滚动，保持稳定呼吸。'],
      cue: '坡度比速度更重要，先保证姿势直立。', mistake: '双手紧抓扶手，身体后仰借力。'
    },

    /* ---------- 力量 ---------- */
    bodyweight_squat: {
      name: '自重深蹲', en: 'BODYWEIGHT SQUAT', category: 'strength', focus: ['臀腿'],
      equipment: 'none', intensity: 1, met: 5.0, icon: 'squat', theme: 'amber',
      defaultWork: 40, defaultRest: 20,
      summary: '下肢训练的基本功，练臀腿也练日常起身的能力。',
      steps: ['双脚略宽于肩，脚尖微微外展，双手在胸前合拢。', '屈髋向后坐，再屈膝下蹲到大腿接近平行地面。', '全脚掌踩地，臀腿发力站起，顶端不要锁死膝盖。'],
      cue: '想象身后有一把椅子，膝盖始终朝脚尖方向。', mistake: '膝盖内扣、含胸，或脚跟离地。'
    },
    lunge: {
      name: '交替弓步蹲', en: 'ALTERNATING LUNGE', category: 'strength', focus: ['臀腿'],
      equipment: 'none', intensity: 2, met: 5.5, icon: 'lunge', theme: 'amber',
      defaultWork: 40, defaultRest: 20,
      summary: '单侧下肢力量训练，帮助改善左右不平衡。',
      steps: ['双脚与髋同宽站立，双手叉腰或自然下垂。', '一条腿向后撤一大步，双膝弯曲下蹲，前侧大腿接近平行地面。', '前脚发力回到站立，换另一条腿交替进行。'],
      cue: '上身保持直立，前膝大致在脚踝正上方。', mistake: '步子太小，前膝远远超过脚尖。'
    },
    knee_pushup: {
      name: '跪姿俯卧撑', en: 'KNEE PUSH-UP', category: 'strength', focus: ['上肢', '核心'],
      equipment: 'mat', intensity: 1, met: 4.0, icon: 'pushup', theme: 'violet',
      defaultWork: 35, defaultRest: 20,
      summary: '俯卧撑的友好版本，循序渐进建立上肢推力。',
      steps: ['双膝跪地，双手略宽于肩，从头到膝保持一条直线。', '屈肘让胸口缓慢靠近地面，手肘与身体约呈 45 度。', '推地回到起始位置，全程收紧腹部和臀部。'],
      cue: '先想“把地面推远”，再想手臂发力。', mistake: '塌腰、撅臀，或手肘完全向外打开。'
    },
    pushup: {
      name: '标准俯卧撑', en: 'PUSH-UP', category: 'strength', focus: ['上肢', '核心'],
      equipment: 'mat', intensity: 2, met: 6.0, icon: 'pushup', theme: 'violet',
      defaultWork: 35, defaultRest: 25,
      summary: '经典自重推力训练，肩膀、胸口和核心一起工作。',
      steps: ['双手略宽于肩撑地，双脚向后伸直，身体成一条直线。', '屈肘下沉，胸口接近地面，手肘向后斜 45 度。', '呼气推地起身，顶端保持肩胛稳定，不塌腰。'],
      cue: '身体像一块会移动的木板，腹部和臀部都要收紧。', mistake: '只点头不降胸，或臀部翘得很高。'
    },
    wall_sit: {
      name: '靠墙静蹲', en: 'WALL SIT', category: 'strength', focus: ['臀腿'],
      equipment: 'none', intensity: 1, met: 3.5, icon: 'squat', theme: 'violet',
      defaultWork: 40, defaultRest: 20,
      summary: '不伤膝盖的等长训练，让大腿前侧稳稳“烧”起来。',
      steps: ['背靠墙站立，双脚向前走一步半，与肩同宽。', '沿墙下滑至大腿接近平行地面，膝盖对准脚踝。', '背部贴墙保持呼吸，坚持到时间结束后慢慢站起。'],
      cue: '感觉在大腿发力，而不是膝盖在硬撑。', mistake: '膝盖超过脚尖太多，或憋气。'
    },
    glute_bridge: {
      name: '臀桥', en: 'GLUTE BRIDGE', category: 'strength', focus: ['臀腿', '核心'],
      equipment: 'mat', intensity: 1, met: 4.0, icon: 'core', theme: 'mint',
      defaultWork: 40, defaultRest: 15,
      summary: '激活臀部、保护下背，久坐人群尤其值得练。',
      steps: ['仰卧屈膝，双脚与髋同宽踩地，脚跟靠近臀部。', '臀部发力把髋部抬起，直到肩膀、髋、膝成一条直线。', '顶端停一秒，夹紧臀部，再缓慢落下。'],
      cue: '先收紧臀部再抬起，腰部不要过度挺起。', mistake: '用腰硬顶，或者膝盖向两侧散开。'
    },
    dumbbell_squat: {
      name: '哑铃高脚杯深蹲', en: 'GOBLET SQUAT', category: 'strength', focus: ['臀腿'],
      equipment: 'dumbbell', intensity: 2, met: 6.0, icon: 'dumbbell', theme: 'violet',
      defaultWork: 40, defaultRest: 20,
      summary: '在胸前抱住一只哑铃，让下肢训练更有负重感。',
      steps: ['双手托住一只哑铃竖放在胸前，手肘靠近身体。', '双脚略宽于肩，屈髋屈膝下蹲，保持胸口抬起。', '脚掌踩稳，臀腿发力站起，顶端收紧臀部。'],
      cue: '手肘轻轻指向地面，核心收紧，不要塌腰。', mistake: '负重过大导致含胸弓背。'
    },
    dumbbell_row: {
      name: '哑铃俯身划船', en: 'DUMBBELL ROW', category: 'strength', focus: ['背部', '上肢'],
      equipment: 'dumbbell', intensity: 2, met: 5.0, icon: 'dumbbell', theme: 'violet',
      defaultWork: 40, defaultRest: 20,
      summary: '把哑铃拉向髋部，练背也改善圆肩含胸。',
      steps: ['双脚与髋同宽，微屈膝，屈髋俯身约 45 度，背部挺直。', '双手握哑铃自然下垂，肩膀放松。', '手肘沿身体向后上方拉，感受肩胛向中间夹，再慢慢放下。'],
      cue: '想象把哑铃放进裤兜，而不是拉向胸口。', mistake: '耸肩、弓背或身体上下晃动借力。'
    },
    dumbbell_press: {
      name: '哑铃推举', en: 'DUMBBELL PRESS', category: 'strength', focus: ['上肢', '肩颈'],
      equipment: 'dumbbell', intensity: 2, met: 5.0, icon: 'dumbbell', theme: 'violet',
      defaultWork: 35, defaultRest: 20,
      summary: '从肩到手臂的垂直推力训练，让穿 T 恤的线条更好看。',
      steps: ['坐姿或站姿，双手各握一只哑铃举到肩旁，掌心向前。', '核心收紧，向上推举哑铃，手臂接近伸直但不锁死。', '缓慢下放回肩旁，保持手肘在手腕下方。'],
      cue: '肋骨不要外翻，推起时呼气。', mistake: '腰部过度后仰，把动作变成斜上推。'
    },
    dumbbell_fly: {
      name: '哑铃侧平举', en: 'LATERAL RAISE', category: 'strength', focus: ['肩颈', '上肢'],
      equipment: 'dumbbell', intensity: 2, met: 4.5, icon: 'dumbbell', theme: 'violet',
      defaultWork: 35, defaultRest: 20,
      summary: '用小重量唤醒肩部外侧，改善溜肩和蝴蝶袖视觉。',
      steps: ['双手各握一只轻哑铃，手臂垂在身体两侧，手肘微屈。', '用肩膀带动手臂向两侧抬起到约肩高。', '停一秒，再缓慢下放，身体不要前后晃动。'],
      cue: '小重量、慢速度，肩膀下沉远离耳朵。', mistake: '重量太大，靠惯性甩起哑铃。'
    },
    dumbbell_deadlift: {
      name: '哑铃硬拉', en: 'DUMBBELL DEADLIFT', category: 'strength', focus: ['臀腿', '背部'],
      equipment: 'dumbbell', intensity: 2, met: 6.0, icon: 'dumbbell', theme: 'violet',
      defaultWork: 40, defaultRest: 20,
      summary: '学会用髋部发力，练臀腿后侧，也保护日常弯腰。',
      steps: ['双手各握一只哑铃放在大腿前侧，双脚与髋同宽，膝盖微屈。', '臀部向后推，哑铃贴着腿向下滑到小腿中段，背部保持平直。', '脚掌踩地，臀部向前推站直，顶端夹紧臀部。'],
      cue: '动作是“髋往后、髋往前”，不是蹲下去。', mistake: '弓背、抬头或哑铃离身体太远。'
    },
    band_row: {
      name: '弹力带划船', en: 'RESISTANCE BAND ROW', category: 'strength', focus: ['背部', '上肢'],
      equipment: 'band', intensity: 1, met: 4.5, icon: 'stretch', theme: 'mint',
      defaultWork: 40, defaultRest: 15,
      summary: '用一条弹力带练背，居家也能给圆肩“踩刹车”。',
      steps: ['坐姿或站姿，把弹力带绕过脚底，双手握住两端。', '背部挺直，手肘贴近身体向后拉，肩胛骨向中间夹。', '缓慢回到手臂伸直，保持弹力带始终有张力。'],
      cue: '想象手肘向后顶到墙，不要耸肩。', mistake: '弹力带回弹太快，身体后仰借力。'
    },
    band_walk: {
      name: '弹力带侧步走', en: 'BANDED LATERAL WALK', category: 'strength', focus: ['臀腿'],
      equipment: 'band', intensity: 1, met: 4.5, icon: 'squat', theme: 'mint',
      defaultWork: 35, defaultRest: 15,
      summary: '在微蹲姿势里横向移动，点亮臀中肌，稳定膝盖。',
      steps: ['把环状弹力带套在膝盖上方或脚踝，双脚与髋同宽。', '屈髋屈膝成半蹲，背部挺直，膝盖对准脚尖。', '保持张力向一侧横移三步，再向另一侧横移三步。'],
      cue: '上半身保持平稳，不要左右摇晃。', mistake: '膝盖内扣，弹力带松掉。'
    },
    leg_press: {
      name: '坐姿腿举机', en: 'LEG PRESS', category: 'strength', focus: ['臀腿'],
      equipment: 'gym', intensity: 2, met: 5.5, icon: 'squat', theme: 'violet',
      defaultWork: 40, defaultRest: 25,
      summary: '在器械上安全地加载下肢力量，适合想练臀腿的新手。',
      steps: ['坐稳并贴紧靠背，双脚与肩同宽踩在踏板中部。', '解开安全锁，屈膝让踏板缓慢靠近身体。', '脚掌发力蹬起，顶端膝盖微屈不锁死，再重复。'],
      cue: '膝盖朝向脚尖，臀部始终贴住座椅。', mistake: '重量过大导致腰臀离开座椅。'
    },
    machine_row: {
      name: '坐姿划船机', en: 'SEATED ROW MACHINE', category: 'strength', focus: ['背部', '上肢'],
      equipment: 'gym', intensity: 1, met: 4.5, icon: 'dumbbell', theme: 'violet',
      defaultWork: 40, defaultRest: 20,
      summary: '固定轨迹更容易找到背部发力感，改善体态。',
      steps: ['调整座椅让胸口贴稳靠垫，双手握住把手。', '肩胛先向后收，手肘贴身向后拉到手柄靠近腹部。', '控制速度慢慢还原，保持肩膀下沉。'],
      cue: '先夹背，再拉手；别把肩膀耸到耳朵旁。', mistake: '身体后仰借力，背部没有参与。'
    },

    /* ---------- 核心 ---------- */
    plank: {
      name: '平板支撑', en: 'FOREARM PLANK', category: 'core', focus: ['核心'],
      equipment: 'mat', intensity: 1, met: 3.8, icon: 'plank', theme: 'mint',
      defaultWork: 30, defaultRest: 20,
      summary: '最经典的抗伸展核心训练，让腰腹学会稳定。',
      steps: ['前臂撑地，手肘在肩膀正下方，双脚向后伸直与髋同宽。', '收紧腹部和臀部，头、肩、髋、踝连成一条直线。', '目视地面，保持自然呼吸到时间结束。'],
      cue: '想象肚脐向脊柱靠近，尾骨微微内卷。', mistake: '塌腰、撅屁股或憋气。'
    },
    dead_bug: {
      name: '死虫式', en: 'DEAD BUG', category: 'core', focus: ['核心'],
      equipment: 'mat', intensity: 1, met: 3.5, icon: 'core', theme: 'mint',
      defaultWork: 35, defaultRest: 15,
      summary: '仰卧也能练核心，重点是对侧手脚的协调与腰部稳定。',
      steps: ['仰卧，双臂指向天花板，双腿抬起，膝盖弯曲 90 度。', '腰部轻轻贴地，同时伸展右臂与左腿，直到接近地面。', '收回起始位置，换左臂与右腿，左右交替。'],
      cue: '全程让下背贴住地面，动作慢一点更有效。', mistake: '腰拱起离地，或动作太快依靠惯性。'
    },
    bird_dog: {
      name: '鸟狗式', en: 'BIRD DOG', category: 'core', focus: ['核心', '背部'],
      equipment: 'mat', intensity: 1, met: 3.2, icon: 'core', theme: 'mint',
      defaultWork: 35, defaultRest: 10,
      summary: '四足跪姿伸展对侧手脚，训练核心稳定的同时养护下背。',
      steps: ['四足跪姿，双手在肩下，双膝在髋下，背部平直。', '同时伸直右臂和左腿，保持骨盆水平。', '停一秒后缓慢收回，换左臂和右腿交替进行。'],
      cue: '想象背上放着一杯水，抬腿时不要翻髋。', mistake: '抬腿过高导致塌腰，或身体左右歪。'
    },
    russian_twist: {
      name: '俄罗斯转体', en: 'RUSSIAN TWIST', category: 'core', focus: ['核心'],
      equipment: 'mat', intensity: 2, met: 4.5, icon: 'core', theme: 'mint',
      defaultWork: 35, defaultRest: 15,
      summary: '坐姿旋转训练腹斜肌，让腰腹更有控制力。',
      steps: ['坐姿屈膝，脚掌踩地，身体微微后倾，背部保持挺直。', '双手在胸前合握，带动肩膀和胸口向一侧转动。', '回到中间再转向另一侧，左右交替，不只用胳膊甩。'],
      cue: '转动的是胸椎，不是腰；想简单些就把脚跟着地。', mistake: '含胸弓背、转体幅度过大。'
    },
    side_plank: {
      name: '侧平板支撑', en: 'SIDE PLANK', category: 'core', focus: ['核心'],
      equipment: 'mat', intensity: 2, met: 4.0, icon: 'plank', theme: 'mint',
      defaultWork: 25, defaultRest: 20,
      summary: '练到腰侧和臀中肌，让躯干在侧向也稳稳当当。',
      steps: ['侧卧，前臂撑地，手肘在肩膀正下方，双腿伸直叠放。', '抬起髋部，让头、肩、髋、踝成一条直线。', '保持均匀呼吸，到时间后换另一侧；可屈膝降低难度。'],
      cue: '下方肩膀主动推地，不要把重量压在关节上。', mistake: '髋部下沉，或身体向前趴。'
    },
    cobra: {
      name: '眼镜蛇式', en: 'COBRA STRETCH', category: 'stretch', focus: ['核心', '背部'],
      equipment: 'mat', intensity: 1, met: 2.8, icon: 'yoga', theme: 'amber',
      defaultWork: 35, defaultRest: 0,
      summary: '温和地打开胸腹前侧，改善长时间伏案后的含胸。',
      steps: ['俯卧，双手放在胸口两侧，手肘靠近身体。', '脚背贴地，双手轻推地面，抬起胸口，耻骨保持贴地。', '肩膀下沉，胸口向前上方延伸，保持顺畅呼吸。'],
      cue: '手只是辅助，更多用背部力量把胸口带起来。', mistake: '耸肩、把脖子向后折，或腰部挤压。'
    },

    /* ---------- 拉伸 ---------- */
    down_dog: {
      name: '下犬式', en: 'DOWNWARD DOG', category: 'stretch', focus: ['全身', '背部', '臀腿'],
      equipment: 'mat', intensity: 1, met: 3.5, icon: 'yoga', theme: 'mint',
      defaultWork: 40, defaultRest: 0,
      summary: '同时拉长背部和大腿后侧，让全身慢慢舒展开。',
      steps: ['四足跪姿，双手在肩前方，手指张开撑地。', '脚趾踩地，臀部向后上方推，让身体形成倒 V 形。', '膝盖可以微屈，脚跟向下找地面，背部保持延展。'],
      cue: '优先让背变长，而不是一定要脚跟落地。', mistake: '耸肩、塌腰、手腕过度受压。'
    },
    child_pose: {
      name: '婴儿式', en: "CHILD'S POSE", category: 'stretch', focus: ['背部', '肩颈'],
      equipment: 'mat', intensity: 1, met: 2.2, icon: 'yoga', theme: 'sky',
      defaultWork: 40, defaultRest: 0,
      summary: '最温柔的休息体式，让后背、腰和肩膀一起放下紧张。',
      steps: ['跪坐在脚跟上，双膝微微打开，大脚趾轻触。', '呼气时上半身向前趴，腹部贴向大腿，额头轻落地面。', '双臂向前舒展或放在身体两侧，保持深长呼吸。'],
      cue: '把呼吸送向后背，想象后背像气球一样慢慢鼓起。', mistake: '臀部翘得很高、肩膀持续紧张。'
    },
    quad_stretch: {
      name: '站姿大腿前侧拉伸', en: 'STANDING QUAD STRETCH', category: 'stretch', focus: ['臀腿'],
      equipment: 'none', intensity: 1, met: 2.3, icon: 'stretch', theme: 'sky',
      defaultWork: 30, defaultRest: 0,
      summary: '放松大腿前侧，缓解久坐或运动后的紧绷。',
      steps: ['侧身单手扶墙站立，另一条腿膝盖微屈作为支撑。', '握住同侧脚踝，把脚跟轻轻拉向臀部。', '两侧膝盖尽量并拢，保持骨盆中立，换边重复。'],
      cue: '膝盖朝下，臀部微微收紧，不要把膝盖向外掰。', mistake: '弓背、膝盖向外打开太多。'
    },
    hip_flexor_stretch: {
      name: '弓步髋屈肌拉伸', en: 'HIP FLEXOR STRETCH', category: 'stretch', focus: ['臀腿'],
      equipment: 'mat', intensity: 1, met: 2.5, icon: 'stretch', theme: 'amber',
      defaultWork: 35, defaultRest: 0,
      summary: '把左右髋前侧拉开，让紧绷的腰和髋部松下来。',
      steps: ['前腿弓步屈膝 90 度，后腿向后跪在地面或垫子上。', '收紧后侧臀部，骨盆轻轻向前推，感受后侧髋前部拉伸。', '停留几个呼吸，换另一侧重复。'],
      cue: '想成骨盆轻轻向前移动，而不是把腰往下塌。', mistake: '弓腰、前膝内扣。'
    },
    figure_four: {
      name: '4字臀部拉伸', en: 'FIGURE-FOUR STRETCH', category: 'stretch', focus: ['臀腿', '背部'],
      equipment: 'mat', intensity: 1, met: 2.5, icon: 'yoga', theme: 'mint',
      defaultWork: 35, defaultRest: 0,
      summary: '深度放松臀部外侧，对久坐后的髋部很友好。',
      steps: ['仰卧屈膝，将右脚踝放在左膝上方，形成“4”字。', '双手抱住左大腿后侧，把左腿慢慢拉向胸口。', '保持右膝自然打开，均匀呼吸后换另一侧。'],
      cue: '如果膝盖有不适，就把双手放到大腿后侧、减小幅度。', mistake: '用手硬压膝盖，或者屏住呼吸。'
    },
    neck_stretch: {
      name: '颈部侧拉伸', en: 'NECK SIDE STRETCH', category: 'stretch', focus: ['肩颈'],
      equipment: 'none', intensity: 1, met: 2.0, icon: 'stretch', theme: 'sky',
      defaultWork: 30, defaultRest: 0,
      summary: '给低头看屏幕的脖子一点喘息空间。',
      steps: ['坐直或站直，右手轻轻放在头顶左侧。', '右耳缓慢靠近右肩，左肩保持下沉，不要用手强拉。', '停留几个呼吸，换另一侧，慢慢地进行。'],
      cue: '重量由头自己落下去，手只是轻轻引导。', mistake: '用力向下掰头，或者耸肩。'
    },
    chest_opener: {
      name: '胸肩打开', en: 'CHEST OPENER', category: 'stretch', focus: ['肩颈', '上肢'],
      equipment: 'none', intensity: 1, met: 2.5, icon: 'stretch', theme: 'sky',
      defaultWork: 30, defaultRest: 0,
      summary: '打开紧绷的胸口，让肩膀回到更舒展的位置。',
      steps: ['站立，双手在身后十指交扣，手臂自然伸直。', '肩膀向后卷，胸口向前上方打开，手臂轻轻远离身体。', '目视前方，保持自然呼吸，不要挺肚子。'],
      cue: '感受锁骨变宽，而不是把手臂硬抬得很高。', mistake: '耸肩、肋骨外翻、腰部过度后仰。'
    },
    supine_twist: {
      name: '仰卧脊柱扭转', en: 'SUPINE SPINAL TWIST', category: 'stretch', focus: ['背部', '核心'],
      equipment: 'mat', intensity: 1, met: 2.3, icon: 'yoga', theme: 'violet',
      defaultWork: 35, defaultRest: 0,
      summary: '躺着完成温和的脊柱旋转，释放腰背一整天的僵硬。',
      steps: ['仰卧，双臂向两侧打开，掌心向上，右膝弯曲抬起。', '右手轻扶右膝，把它慢慢带向身体左侧，右肩尽量贴地。', '头可以转向右侧，停留呼吸后换边重复。'],
      cue: '让重力帮你完成扭转，不要用手猛压膝盖。', mistake: '肩膀离地、憋气。'
    }
  };

  var GOALS = {
    fatloss: {
      label: '减脂轻体', short: '减脂', planName: '燃脂塑形计划', theme: 'coral', icon: 'flame',
      desc: '想更轻盈，降低体脂', longDesc: '用连续的力量与有氧组合，把心率留在燃脂区间，同时保留肌肉。',
      coachNote: '保持动作连贯，组间别急着坐下，轻轻走动让心率平稳回落。宁可少做一轮，也不要用变形换次数。',
      flavours: [
        { title: '全身燃脂 · 活力循环', weights: { cardio: 3.0, strength: 2.3, core: 1.2 }, focusBias: [], tags: ['燃脂', '全身循环'] },
        { title: '核心燃脂 · 稳定输出', weights: { cardio: 2.4, strength: 1.2, core: 3.0 }, focusBias: ['核心'], tags: ['燃脂', '核心'] },
        { title: '臀腿燃脂 · 轻快进阶', weights: { cardio: 2.2, strength: 3.0, core: 0.8 }, focusBias: ['臀腿'], tags: ['燃脂', '臀腿'] }
      ]
    },
    muscle: {
      label: '增肌塑形', short: '增肌', planName: '力量塑形计划', theme: 'violet', icon: 'dumbbell',
      desc: '想要线条，提升力量', longDesc: '以多关节力量动作为主，给肌肉足够的刺激，再用核心训练稳住身体。',
      coachNote: '每次发力前先收紧核心，宁可用轻一点的阻力，也要把动作做完整。组间休息时保持顺畅呼吸。',
      flavours: [
        { title: '全身力量 · 基础塑形', weights: { strength: 3.1, core: 1.3, cardio: 0.4 }, focusBias: [], tags: ['力量', '全身'] },
        { title: '臀腿塑形 · 稳定发力', weights: { strength: 3.4, core: 0.8, cardio: 0.3 }, focusBias: ['臀腿'], tags: ['力量', '臀腿'] },
        { title: '上肢力量 · 紧致线条', weights: { strength: 3.2, core: 0.8, cardio: 0.4 }, focusBias: ['上肢'], tags: ['力量', '上肢'] },
        { title: '背部力量 · 挺拔体态', weights: { strength: 3.0, core: 1.2, cardio: 0.4 }, focusBias: ['背部'], tags: ['力量', '背部'] }
      ]
    },
    endurance: {
      label: '提升体能', short: '体能', planName: '心肺进阶计划', theme: 'sky', icon: 'bolt',
      desc: '想更有劲，心肺更稳', longDesc: '用节奏练习和全身循环提高心肺耐力，让你爬楼、跑步和日常活动都更轻松。',
      coachNote: '用能说短句的节奏完成每一组，最后 1 轮再尝试提速。如果出现头晕、胸闷等不适，请立刻停止并休息。',
      flavours: [
        { title: '心肺进阶 · 节奏循环', weights: { cardio: 3.2, strength: 1.2, core: 1.4 }, focusBias: [], tags: ['心肺', '节奏'] },
        { title: '耐力构建 · 全身间歇', weights: { cardio: 3.0, strength: 1.7, core: 1.2 }, focusBias: [], tags: ['心肺', '耐力'] },
        { title: '核心体能 · 稳定输出', weights: { core: 2.5, cardio: 2.2, strength: 1.1 }, focusBias: ['核心'], tags: ['心肺', '核心'] }
      ]
    },
    relax: {
      label: '舒缓放松', short: '舒缓', planName: '舒缓恢复计划', theme: 'mint', icon: 'leaf',
      desc: '想松一松，改善僵硬', longDesc: '用轻柔的拉伸与呼吸释放紧绷，不追求速度和酸痛，让身体在舒服的范围里慢慢打开。',
      coachNote: '不要追求疼痛感，保持绵长呼吸，每个拉伸停留 20–30 秒。如果某个姿势不舒服，减小幅度或直接跳过。',
      flavours: [
        { title: '舒缓拉伸 · 释放紧绷', weights: { stretch: 3.2 }, focusBias: [], tags: ['舒缓', '全身拉伸'] },
        { title: '肩颈舒展 · 久坐自救', weights: { stretch: 3.2 }, focusBias: ['肩颈'], tags: ['舒缓', '肩颈'] },
        { title: '睡前放松 · 全身舒展', weights: { stretch: 3.2 }, focusBias: ['背部'], tags: ['舒缓', '睡前'] }
      ]
    }
  };

  var LEVELS = {
    beginner: { label: '初级', desc: '刚开始运动，想先建立习惯', bars: 1, maxIntensity: 2 },
    intermediate: { label: '中级', desc: '能完成约 20 分钟的训练', bars: 2, maxIntensity: 3 },
    advanced: { label: '进阶', desc: '运动基础不错，喜欢挑战', bars: 3, maxIntensity: 3 }
  };

  var PLACES = {
    home: { label: '居家徒手', desc: '一块空地就能开始', icon: 'home', allowed: ['none', 'mat'], short: '居家' },
    home_equip: { label: '居家小器械', desc: '有哑铃 / 弹力带 / 瑜伽垫', icon: 'dumbbell', allowed: ['none', 'mat', 'dumbbell', 'band'], short: '居家小器械' },
    gym: { label: '健身房', desc: '器械更齐全，氛围更专注', icon: 'target', allowed: ['none', 'mat', 'dumbbell', 'band', 'gym'], short: '健身房' },
    outdoor: { label: '户外 / 随时', desc: '公园、跑道，说走就走', icon: 'sun', allowed: ['none'], short: '户外' }
  };

  var FOCUS_OPTIONS = [
    { value: '全身', desc: '全身综合提升' },
    { value: '核心', desc: '腰腹稳定与线条' },
    { value: '臀腿', desc: '下肢力量与线条' },
    { value: '上肢', desc: '手臂、肩背与推力' },
    { value: '肩颈', desc: '改善僵硬与体态' },
    { value: '背部', desc: '体态舒展与背部力量' }
  ];

  var EQUIPMENT_LABELS = { none: '徒手', mat: '瑜伽垫', dumbbell: '哑铃', band: '弹力带', gym: '健身房器械' };

  var SCHEDULES = {
    2: [1, 4],
    3: [0, 2, 4],
    4: [0, 2, 4, 5],
    5: [0, 1, 2, 4, 5],
    6: [0, 1, 2, 3, 4, 5]
  };

  var COURSE_CATEGORIES = [
    { key: 'all', label: '全部' },
    { key: 'burn', label: '燃脂' },
    { key: 'strength', label: '力量' },
    { key: 'core', label: '核心' },
    { key: 'stretch', label: '拉伸' }
  ];

  var COURSES = [
    {
      id: 'fat_burn_no_jump', title: '全身燃脂 · 无跳跃版', category: 'burn', level: 1,
      goals: ['fatloss', 'endurance'], theme: 'coral', icon: 'flame',
      tags: ['无跳跃', '全身', '徒手'],
      desc: '不跑不跳，用连续的力量与节奏把心率稳稳托在燃脂区间，对膝踝和楼下邻居都很友好。',
      note: '动作之间不要完全停下来，原地踏步也是积极恢复。',
      spec: {
        warmup: [{ ex: 'march_in_place', work: 40, rest: 10 }, { ex: 'shoulder_circles', work: 30, rest: 5 }, { ex: 'bodyweight_squat', work: 35, rest: 10 }],
        main: [{ ex: 'bodyweight_squat', work: 40, rest: 15 }, { ex: 'knee_pushup', work: 35, rest: 15 }, { ex: 'glute_bridge', work: 35, rest: 15 }, { ex: 'skater', work: 35, rest: 15 }, { ex: 'mountain_climbers', work: 30, rest: 15 }],
        rounds: 3,
        cooldown: [{ ex: 'down_dog', work: 35, rest: 0 }, { ex: 'child_pose', work: 35, rest: 0 }, { ex: 'neck_stretch', work: 30, rest: 0 }]
      }
    },
    {
      id: 'hiit_blast', title: 'HIIT 燃脂 · 进阶挑战', category: 'burn', level: 3,
      goals: ['fatloss', 'endurance'], theme: 'rose', icon: 'bolt',
      tags: ['高强度', '间歇', '徒手'],
      desc: '短时间、高效率的间歇挑战。四个爆发动作循环三轮，适合已经有一定运动基础、想突破平台期的你。',
      note: '强度较高，建议每周不超过 2 次，并与低强度训练交替安排。',
      spec: {
        warmup: [{ ex: 'march_in_place', work: 35, rest: 10 }, { ex: 'arm_swings', work: 25, rest: 5 }, { ex: 'jumping_jack', work: 30, rest: 10 }],
        main: [{ ex: 'burpee', work: 25, rest: 30 }, { ex: 'high_knees', work: 30, rest: 25 }, { ex: 'jump_squat', work: 25, rest: 30 }, { ex: 'mountain_climbers', work: 30, rest: 25 }],
        rounds: 3,
        cooldown: [{ ex: 'child_pose', work: 35, rest: 0 }, { ex: 'quad_stretch', work: 30, rest: 0 }, { ex: 'chest_opener', work: 30, rest: 0 }]
      }
    },
    {
      id: 'glute_legs_basic', title: '臀腿塑形 · 徒手基础', category: 'strength', level: 1,
      goals: ['muscle', 'fatloss'], theme: 'amber', icon: 'squat',
      tags: ['臀腿', '徒手', '基础'],
      desc: '从深蹲、弓步到臀桥，用自重把臀腿的推、拉、伸髋模式一次练全，不需要任何器械。',
      note: '把注意力放在臀部和大腿的发力上，膝盖始终对准脚尖方向。',
      spec: {
        warmup: [{ ex: 'hip_circles', work: 35, rest: 5 }, { ex: 'leg_swings', work: 30, rest: 5 }, { ex: 'glute_bridge', work: 35, rest: 10 }],
        main: [{ ex: 'bodyweight_squat', work: 45, rest: 20 }, { ex: 'lunge', work: 40, rest: 20 }, { ex: 'glute_bridge', work: 45, rest: 15 }, { ex: 'wall_sit', work: 35, rest: 20 }, { ex: 'skater', work: 35, rest: 20 }],
        rounds: 3,
        cooldown: [{ ex: 'quad_stretch', work: 30, rest: 0 }, { ex: 'hip_flexor_stretch', work: 35, rest: 0 }, { ex: 'figure_four', work: 35, rest: 0 }]
      }
    },
    {
      id: 'upper_dumbbell', title: '上肢力量 · 哑铃进阶', category: 'strength', level: 2,
      goals: ['muscle'], theme: 'violet', icon: 'dumbbell',
      tags: ['上肢', '哑铃', '塑形'],
      desc: '推举、划船、侧平举加核心稳定，给肩膀、手臂和背部完整的刺激，改善圆肩与松弛线条。',
      note: '准备一对可调哑铃；重量以最后两次略吃力、但动作不变形为准。',
      spec: {
        warmup: [{ ex: 'arm_swings', work: 30, rest: 5 }, { ex: 'shoulder_circles', work: 30, rest: 5 }, { ex: 'cat_cow', work: 40, rest: 5 }],
        main: [{ ex: 'dumbbell_press', work: 35, rest: 25 }, { ex: 'dumbbell_row', work: 40, rest: 25 }, { ex: 'pushup', work: 30, rest: 25 }, { ex: 'dumbbell_fly', work: 35, rest: 20 }, { ex: 'plank', work: 30, rest: 25 }],
        rounds: 3,
        cooldown: [{ ex: 'child_pose', work: 35, rest: 0 }, { ex: 'chest_opener', work: 30, rest: 0 }, { ex: 'neck_stretch', work: 30, rest: 0 }]
      }
    },
    {
      id: 'core_stability', title: '核心稳定 · 平板进阶', category: 'core', level: 2,
      goals: ['muscle', 'fatloss', 'endurance'], theme: 'mint', icon: 'core',
      tags: ['核心', '稳定', '瑜伽垫'],
      desc: '不只练腹肌，更练“抗晃动”的能力。平板、死虫、鸟狗和侧平板组合，让腰腹真正成为力量的中转站。',
      note: '核心训练追求动作质量。腰部一旦拱起，就缩小幅度或延长休息。',
      spec: {
        warmup: [{ ex: 'cat_cow', work: 35, rest: 5 }, { ex: 'glute_bridge', work: 35, rest: 10 }, { ex: 'bird_dog', work: 35, rest: 10 }],
        main: [{ ex: 'plank', work: 30, rest: 20 }, { ex: 'dead_bug', work: 35, rest: 15 }, { ex: 'bird_dog', work: 35, rest: 15 }, { ex: 'side_plank', work: 25, rest: 20 }, { ex: 'russian_twist', work: 30, rest: 15 }],
        rounds: 3,
        cooldown: [{ ex: 'child_pose', work: 35, rest: 0 }, { ex: 'cobra', work: 30, rest: 0 }, { ex: 'supine_twist', work: 35, rest: 0 }]
      }
    },
    {
      id: 'shoulder_relief', title: '久坐拯救 · 肩颈舒展', category: 'stretch', level: 1,
      goals: ['relax'], theme: 'sky', icon: 'stretch',
      tags: ['肩颈', '久坐', '轻柔'],
      desc: '给低头看屏幕的肩颈一次认真放松：从侧腰、胸口到颈部，慢慢打开，不追求酸痛感。',
      note: '全程用鼻子缓慢吸气、嘴巴轻轻呼气。任何动作都不需要做到极限。',
      spec: {
        warmup: [{ ex: 'side_bend', work: 30, rest: 5 }, { ex: 'shoulder_circles', work: 30, rest: 5 }, { ex: 'cat_cow', work: 35, rest: 5 }],
        main: [{ ex: 'neck_stretch', work: 35, rest: 5 }, { ex: 'chest_opener', work: 35, rest: 5 }, { ex: 'child_pose', work: 40, rest: 5 }, { ex: 'cat_cow', work: 35, rest: 5 }],
        rounds: 2,
        cooldown: [{ ex: 'cobra', work: 30, rest: 0 }, { ex: 'supine_twist', work: 35, rest: 0 }]
      }
    },
    {
      id: 'sleep_stretch', title: '睡前舒缓 · 全身拉伸', category: 'stretch', level: 1,
      goals: ['relax'], theme: 'violet', icon: 'moon',
      tags: ['睡前', '全身', '低强度'],
      desc: '关掉屏幕，把一天的紧绷交給呼吸和伸展。温和的全身拉伸，帮助身体从“战斗模式”切换到休息模式。',
      note: '把灯光调暗一些，每个动作都配合缓慢的深呼吸，不要追求幅度。',
      spec: {
        warmup: [{ ex: 'cat_cow', work: 35, rest: 5 }, { ex: 'side_bend', work: 30, rest: 5 }],
        main: [{ ex: 'down_dog', work: 40, rest: 5 }, { ex: 'child_pose', work: 45, rest: 5 }, { ex: 'hip_flexor_stretch', work: 35, rest: 5 }, { ex: 'supine_twist', work: 40, rest: 5 }, { ex: 'figure_four', work: 35, rest: 5 }],
        rounds: 2,
        cooldown: [{ ex: 'child_pose', work: 40, rest: 0 }, { ex: 'cobra', work: 30, rest: 0 }, { ex: 'neck_stretch', work: 30, rest: 0 }]
      }
    },
    {
      id: 'morning_activation', title: '元气唤醒 · 晨间激活', category: 'burn', level: 1,
      goals: ['fatloss', 'endurance'], theme: 'amber', icon: 'sun',
      tags: ['晨间', '低冲击', '徒手'],
      desc: '不用咖啡也能清醒。十分钟的轻快循环，把僵硬的关节和沉睡的心肺一起叫醒，给一天开个好头。',
      note: '早上身体温度偏低，热身不要省。动作幅度由小到大，慢慢进入状态。',
      spec: {
        warmup: [{ ex: 'march_in_place', work: 35, rest: 5 }, { ex: 'arm_swings', work: 30, rest: 5 }, { ex: 'hip_circles', work: 30, rest: 5 }],
        main: [{ ex: 'jog_in_place', work: 40, rest: 10 }, { ex: 'bodyweight_squat', work: 35, rest: 15 }, { ex: 'jumping_jack', work: 30, rest: 15 }, { ex: 'shadow_boxing', work: 35, rest: 10 }, { ex: 'lunge', work: 35, rest: 15 }],
        rounds: 2,
        cooldown: [{ ex: 'cat_cow', work: 35, rest: 0 }, { ex: 'chest_opener', work: 30, rest: 0 }, { ex: 'quad_stretch', work: 30, rest: 0 }]
      }
    },
    {
      id: 'endurance_rhythm', title: '心肺耐力 · 节奏循环', category: 'burn', level: 2,
      goals: ['endurance', 'fatloss'], theme: 'sky', icon: 'run',
      tags: ['心肺', '耐力', '低冲击选项'],
      desc: '把五个基础有氧动作串成稳定节奏，三轮循环逐步拉长你的“能说短句”运动时间。',
      note: '如果中途无法说短句，就把动作幅度减小或延长组间休息。',
      spec: {
        warmup: [{ ex: 'march_in_place', work: 35, rest: 10 }, { ex: 'hip_circles', work: 30, rest: 5 }, { ex: 'leg_swings', work: 30, rest: 5 }],
        main: [{ ex: 'jog_in_place', work: 45, rest: 15 }, { ex: 'jumping_jack', work: 35, rest: 20 }, { ex: 'high_knees', work: 30, rest: 25 }, { ex: 'skater', work: 35, rest: 20 }, { ex: 'shadow_boxing', work: 40, rest: 15 }],
        rounds: 3,
        cooldown: [{ ex: 'quad_stretch', work: 30, rest: 0 }, { ex: 'hip_flexor_stretch', work: 35, rest: 0 }, { ex: 'chest_opener', work: 30, rest: 0 }]
      }
    },
    {
      id: 'gym_fullbody', title: '健身房 · 全身器械循环', category: 'burn', level: 2,
      goals: ['fatloss', 'muscle', 'endurance'], theme: 'lime', icon: 'dumbbell',
      tags: ['健身房', '器械', '全身'],
      desc: '用跑步机、腿举机、划船机和哑铃串起完整循环，有氧与力量一次完成，适合在健身房高效训练的你。',
      note: '需要健身房器械。使用器械前请先调整座椅和重量，必要时请教练协助。',
      spec: {
        warmup: [{ ex: 'arm_swings', work: 30, rest: 5 }, { ex: 'shoulder_circles', work: 30, rest: 5 }, { ex: 'bodyweight_squat', work: 35, rest: 10 }],
        main: [{ ex: 'treadmill_incline', work: 50, rest: 15 }, { ex: 'leg_press', work: 40, rest: 25 }, { ex: 'machine_row', work: 40, rest: 25 }, { ex: 'dumbbell_press', work: 35, rest: 25 }, { ex: 'plank', work: 30, rest: 25 }],
        rounds: 3,
        cooldown: [{ ex: 'child_pose', work: 35, rest: 0 }, { ex: 'quad_stretch', work: 30, rest: 0 }, { ex: 'chest_opener', work: 30, rest: 0 }]
      }
    },
    {
      id: 'band_flow', title: '弹力带 · 全身塑形', category: 'strength', level: 1,
      goals: ['muscle', 'fatloss'], theme: 'mint', icon: 'stretch',
      tags: ['弹力带', '全身', '居家'],
      desc: '一条弹力带就能完成的全身塑形。划船练背、侧步走练臀、配合自重动作，把居家训练变得更有挑战。',
      note: '准备一条中等阻力的环状弹力带。检查带体没有破损，动作全程保持张力。',
      spec: {
        warmup: [{ ex: 'arm_swings', work: 30, rest: 5 }, { ex: 'shoulder_circles', work: 30, rest: 5 }, { ex: 'hip_circles', work: 30, rest: 5 }],
        main: [{ ex: 'band_row', work: 40, rest: 15 }, { ex: 'band_walk', work: 35, rest: 15 }, { ex: 'bodyweight_squat', work: 40, rest: 20 }, { ex: 'glute_bridge', work: 40, rest: 15 }, { ex: 'plank', work: 30, rest: 20 }],
        rounds: 3,
        cooldown: [{ ex: 'quad_stretch', work: 30, rest: 0 }, { ex: 'chest_opener', work: 30, rest: 0 }, { ex: 'neck_stretch', work: 30, rest: 0 }]
      }
    }
  ];

  /* ---------- 每日科学配餐 ---------- *
   * 营养数值为“一份”的估算值；实际食材品牌与烹饪用油会影响结果。
   * 每日三餐按早餐 25% / 午餐 40% / 晚餐 35% 分配热量。
   */
  var MEAL_META = {
    breakfast: { label: '早餐', en: 'BREAKFAST', share: 0.25, time: '建议 07:00–09:00', icon: 'sun', tagline: '唤醒代谢，给上午稳定的能量' },
    lunch: { label: '午餐', en: 'LUNCH', share: 0.40, time: '建议 11:30–13:30', icon: 'bolt', tagline: '吃够蛋白和主食，为下午续航' },
    dinner: { label: '晚餐', en: 'DINNER', share: 0.35, time: '建议 17:30–20:00', icon: 'moon', tagline: '清淡但不将就，照顾恢复与睡眠' }
  };

  var DIET_META = {
    balanced: {
      label: '均衡饮食', en: 'BALANCED', proteinPerKg: 1.6, proteinFloorRatio: 0.24, fatRatio: 0.28,
      desc: '三大营养素比例均衡，适合大多数人长期坚持。'
    },
    high_protein: {
      label: '高蛋白', en: 'HIGH PROTEIN', proteinPerKg: 2.0, proteinFloorRatio: 0.30, fatRatio: 0.25,
      desc: '提高蛋白质比例，配合力量训练帮助肌肉修复与生长。'
    },
    vegetarian: {
      label: '素食为主', en: 'VEGETARIAN', proteinPerKg: 1.5, proteinFloorRatio: 0.20, fatRatio: 0.28,
      desc: '以豆制品、全谷物、蔬菜和蛋奶为主，同样要把蛋白质吃够。'
    }
  };

  var ACTIVITY_META = {
    auto: { label: '自动估算', factor: null, desc: '按每周训练频率 × 时长的训练量估算' },
    sedentary: { label: '久坐少动', factor: 1.2, desc: '大部分时间坐着，日常步行较少' },
    light: { label: '轻度活动', factor: 1.375, desc: '每周有 1–3 次轻运动，日常会走动' },
    moderate: { label: '中度活动', factor: 1.55, desc: '每周 3–5 次中等强度运动或较多体力活动' },
    high: { label: '高度活动', factor: 1.725, desc: '每周 6–7 次高强度运动或体力工作' }
  };

  var DISHES = [
    /* ---------- 早餐 · 均衡 ---------- */
    {
      id: 'oat_blueberry_bowl', name: '燕麦蓝莓酸奶碗配水煮蛋', emoji: '🫐', theme: 'violet',
      meal: 'breakfast', diets: ['balanced'], kcal: 485, protein: 29, carbs: 53, fat: 17, fiber: 8,
      tags: ['高纤维', '稳定能量'], allergens: ['麸质', '奶', '蛋'],
      summary: '燕麦和希腊酸奶提供缓慢释放的碳水与蛋白，蓝莓补充花青素，上午更耐饿。',
      ingredients: [
        { name: '即食燕麦', qty: 45, unit: 'g' }, { name: '无糖希腊酸奶', qty: 150, unit: 'g' },
        { name: '蓝莓', qty: 60, unit: 'g' }, { name: '鸡蛋', qty: 1, unit: '个' },
        { name: '奇亚籽', qty: 5, unit: 'g' }, { name: '低脂牛奶', qty: 100, unit: 'ml' }
      ],
      steps: ['燕麦加牛奶浸泡 3 分钟，或小火煮至微微浓稠。', '拌入希腊酸奶，铺上蓝莓与奇亚籽；鸡蛋另煮 8 分钟。', '先吃鸡蛋和酸奶，再慢慢吃燕麦碗，搭配一杯温水。'],
      tip: '喜欢温热口感可把蓝莓换成应季莓果；乳糖不耐受时改用无乳糖酸奶和牛奶。'
    },
    {
      id: 'egg_avocado_toast', name: '全麦鸡蛋牛油果三明治配豆浆', emoji: '🥑', theme: 'amber',
      meal: 'breakfast', diets: ['balanced'], kcal: 410, protein: 23, carbs: 38, fat: 18, fiber: 6,
      tags: ['快手', '优质蛋白'], allergens: ['麸质', '蛋', '大豆'],
      summary: '全麦面包配鸡蛋与牛油果，碳水、蛋白和好脂肪一次到位，早上十分钟就能完成。',
      ingredients: [
        { name: '全麦面包', qty: 2, unit: '片' }, { name: '鸡蛋', qty: 1, unit: '个' },
        { name: '牛油果', qty: 50, unit: 'g' }, { name: '番茄', qty: 80, unit: 'g' },
        { name: '菠菜', qty: 50, unit: 'g' }, { name: '无糖豆浆', qty: 250, unit: 'ml' }
      ],
      steps: ['鸡蛋煎成太阳蛋或少油炒蛋；番茄与菠菜洗净沥干。', '面包烤至微脆，涂上压碎的牛油果，依次放菠菜、番茄和鸡蛋。', '对半切开，搭配一杯无糖豆浆食用。'],
      tip: '牛油果每次控制在半个以内；想减少热量可用 1/3 个牛油果并多加一份蔬菜。'
    },
    {
      id: 'millet_pumpkin_set', name: '小米南瓜粥配鸡蛋、菠菜牛奶', emoji: '🎃', theme: 'amber',
      meal: 'breakfast', diets: ['balanced'], kcal: 465, protein: 22, carbs: 60, fat: 15, fiber: 5,
      tags: ['暖胃', '低脂'], allergens: ['奶', '蛋'],
      summary: '小米南瓜粥温和好消化，搭配鸡蛋和牛奶补足蛋白质，是肠胃敏感时的稳妥早餐。',
      ingredients: [
        { name: '小米', qty: 45, unit: 'g' }, { name: '南瓜', qty: 150, unit: 'g' },
        { name: '鸡蛋', qty: 1, unit: '个' }, { name: '菠菜', qty: 100, unit: 'g' },
        { name: '低脂牛奶', qty: 250, unit: 'ml' }
      ],
      steps: ['小米淘洗后与去皮南瓜块加水同煮，大火煮开转小火 20 分钟。', '鸡蛋水煮 8 分钟，菠菜焯水 30 秒后捞出。', '粥煮至软糯关火，配鸡蛋、菠菜和温牛奶一起吃。'],
      tip: '南瓜本身有甜味，不必再加糖；血糖管理中请把粥煮得稍稠并先吃鸡蛋和蔬菜。'
    },

    /* ---------- 早餐 · 高蛋白 ---------- */
    {
      id: 'greek_yogurt_fruit_toast', name: '希腊酸奶水果奇亚籽碗配全麦吐司', emoji: '🍓', theme: 'lime',
      meal: 'breakfast', diets: ['balanced', 'high_protein'], kcal: 530, protein: 38, carbs: 59, fat: 16, fiber: 8,
      tags: ['高蛋白', '高钙'], allergens: ['麸质', '奶', '蛋'],
      summary: '浓稠希腊酸奶提供乳清蛋白，香蕉与全麦吐司补充糖原，适合训练日或上午容易饿的人。',
      ingredients: [
        { name: '无糖希腊酸奶', qty: 250, unit: 'g' }, { name: '香蕉', qty: 100, unit: 'g' },
        { name: '奇亚籽', qty: 10, unit: 'g' }, { name: '全麦吐司', qty: 2, unit: '片' },
        { name: '鸡蛋', qty: 1, unit: '个' }
      ],
      steps: ['希腊酸奶盛入碗中，香蕉切片铺在上面，撒上奇亚籽。', '全麦吐司烤至微脆，鸡蛋水煮或煎成溏心蛋。', '酸奶碗配吐司和鸡蛋一起吃，可加少量肉桂粉提香。'],
      tip: '选择配料表只有生牛乳和菌种的希腊酸奶，避免风味酸奶里的额外糖分。'
    },
    {
      id: 'chicken_veggie_wrap', name: '鸡胸蔬菜全麦卷配无糖豆浆', emoji: '🌯', theme: 'coral',
      meal: 'breakfast', diets: ['balanced', 'high_protein'], kcal: 470, protein: 48, carbs: 42, fat: 12, fiber: 6,
      tags: ['高蛋白', '随身'], allergens: ['麸质', '大豆'],
      summary: '全麦卷饼包裹鸡胸肉和大量蔬菜，蛋白质密度高，也方便提前做好带走。',
      ingredients: [
        { name: '全麦卷饼', qty: 1, unit: '张' }, { name: '鸡胸肉', qty: 100, unit: 'g' },
        { name: '生菜', qty: 40, unit: 'g' }, { name: '番茄', qty: 60, unit: 'g' },
        { name: '黄瓜', qty: 60, unit: 'g' }, { name: '无糖豆浆', qty: 250, unit: 'ml' }
      ],
      steps: ['鸡胸肉用黑胡椒和少量盐腌 10 分钟，平底锅少油煎熟后切条。', '卷饼铺上生菜、番茄、黄瓜和鸡胸条，卷紧后对半切开。', '搭配无糖豆浆食用；提前做好时把蔬菜与鸡肉分开放，吃前再卷。'],
      tip: '鸡胸肉不要煎过头，中心刚熟即可；可一次多煎几块分装冷藏，第二天更省时。'
    },
    {
      id: 'tofu_egg_custard', name: '嫩豆腐鸡蛋羹配玉米豆浆', emoji: '🥣', theme: 'mint',
      meal: 'breakfast', diets: ['balanced', 'high_protein'], kcal: 505, protein: 40, carbs: 32, fat: 24, fiber: 5,
      tags: ['高蛋白', '植物蛋白'], allergens: ['大豆', '蛋'],
      summary: '嫩豆腐和鸡蛋蒸成滑嫩蛋羹，再配玉米和豆浆，蛋奶素也能吃到充足蛋白。',
      ingredients: [
        { name: '嫩豆腐', qty: 200, unit: 'g' }, { name: '鸡蛋', qty: 2, unit: '个' },
        { name: '甜玉米粒', qty: 100, unit: 'g' }, { name: '毛豆仁', qty: 40, unit: 'g' },
        { name: '无糖豆浆', qty: 250, unit: 'ml' }
      ],
      steps: ['鸡蛋打散，加入等量温水搅匀并过筛；嫩豆腐切块放入碗中。', '倒入蛋液，水开后中火蒸 10–12 分钟，关火焖 2 分钟。', '玉米和毛豆煮熟，配蛋羹和无糖豆浆一起吃。'],
      tip: '蛋液与水的比例约 1:1，盖一层盘子或耐热保鲜膜可减少气孔；毛豆要彻底煮熟。'
    },

    /* ---------- 早餐 · 素食为主 ---------- */
    {
      id: 'purple_sweet_potato_soy_oat', name: '紫薯豆浆燕麦碗配混合坚果', emoji: '🍠', theme: 'violet',
      meal: 'breakfast', diets: ['balanced', 'vegetarian'], kcal: 550, protein: 22, carbs: 72, fat: 19, fiber: 10,
      tags: ['植物蛋白', '高纤维'], allergens: ['大豆', '坚果'],
      summary: '紫薯、燕麦和豆浆组成高纤维早餐，坚果补充不饱和脂肪，饱腹感可以持续到中午。',
      ingredients: [
        { name: '紫薯', qty: 150, unit: 'g' }, { name: '即食燕麦', qty: 40, unit: 'g' },
        { name: '无糖豆浆', qty: 250, unit: 'ml' }, { name: '混合坚果', qty: 15, unit: 'g' },
        { name: '南瓜籽仁', qty: 10, unit: 'g' }
      ],
      steps: ['紫薯去皮切块蒸 15 分钟，压成泥或保留块状。', '燕麦用热豆浆冲泡 3 分钟，拌入紫薯。', '撒上混合坚果和南瓜籽仁，慢慢咀嚼食用。'],
      tip: '坚果热量密度高，建议称重后食用；对坚果过敏时换成等量南瓜籽并确认燕麦无交叉污染。'
    },
    {
      id: 'wholewheat_mushroom_buns', name: '全麦香菇青菜包配毛豆豆浆', emoji: '🥟', theme: 'mint',
      meal: 'breakfast', diets: ['balanced', 'vegetarian'], kcal: 480, protein: 29, carbs: 63, fat: 12, fiber: 11,
      tags: ['素食', '高纤维'], allergens: ['麸质', '大豆'],
      summary: '全麦包子的复合碳水配毛豆与豆浆，植物蛋白互补，是方便又扎实的素食早餐。',
      ingredients: [
        { name: '全麦香菇青菜包', qty: 2, unit: '个' }, { name: '毛豆仁', qty: 80, unit: 'g' },
        { name: '无糖豆浆', qty: 250, unit: 'ml' }, { name: '凉拌菠菜', qty: 80, unit: 'g' }
      ],
      steps: ['包子充分蒸透，毛豆仁水煮 8–10 分钟至熟。', '菠菜焯水后挤干，加少量香醋和芝麻油拌匀。', '包子、毛豆、菠菜和豆浆一起食用。'],
      tip: '买包子时看配料表，优先选择全麦粉排在前几位、馅料少油少盐的产品。'
    },
    {
      id: 'savory_tofu_pudding_set', name: '咸豆花配玉米红薯与核桃豆浆', emoji: '🌽', theme: 'amber',
      meal: 'breakfast', diets: ['balanced', 'vegetarian'], kcal: 480, protein: 28, carbs: 52, fat: 18, fiber: 10,
      tags: ['植物蛋白', '高纤维'], allergens: ['大豆', '坚果'],
      summary: '嫩豆花和豆浆提供大豆蛋白，玉米、红薯补充慢碳水，核桃带来好脂肪，咸甜口味都能满足。',
      ingredients: [
        { name: '嫩豆腐', qty: 250, unit: 'g' }, { name: '甜玉米', qty: 100, unit: 'g' },
        { name: '红薯', qty: 100, unit: 'g' }, { name: '菠菜', qty: 100, unit: 'g' },
        { name: '核桃仁', qty: 10, unit: 'g' }, { name: '无糖豆浆', qty: 200, unit: 'ml' }
      ],
      steps: ['嫩豆腐隔水加热 3 分钟，做成温热豆花，加少量生抽和葱花调味。', '玉米与红薯蒸熟，菠菜焯水后切段。', '配核桃仁和无糖豆浆一起吃，坚果控制在约一小把。'],
      tip: '如果对豆制品敏感或在服用甲状腺相关药物，请遵医嘱调整豆制品摄入时间与份量。'
    },

    /* ---------- 午餐 · 均衡 ---------- */
    {
      id: 'chicken_quinoa_bowl', name: '香煎鸡胸藜麦碗', emoji: '🥗', theme: 'lime',
      meal: 'lunch', diets: ['balanced'], kcal: 715, protein: 60, carbs: 62, fat: 25, fiber: 12,
      tags: ['高蛋白', '训练后'], allergens: [],
      summary: '鸡胸肉配藜麦、牛油果和彩色蔬菜，蛋白质充足、脂肪来源好，是训练后恢复的经典组合。',
      ingredients: [
        { name: '鸡胸肉', qty: 150, unit: 'g' }, { name: '藜麦（干）', qty: 60, unit: 'g' },
        { name: '牛油果', qty: 50, unit: 'g' }, { name: '混合生菜', qty: 100, unit: 'g' },
        { name: '圣女果', qty: 80, unit: 'g' }, { name: '甜玉米粒', qty: 60, unit: 'g' },
        { name: '橄榄油', qty: 8, unit: 'g' }
      ],
      steps: ['藜麦冲洗后加约 1.5 倍水煮 15 分钟，关火焖 5 分钟后沥干。', '鸡胸肉用黑胡椒、盐和少量橄榄油腌 10 分钟，中火煎至两面金黄、中心熟透，静置后切片。', '碗底铺生菜，放入藜麦、玉米、圣女果和鸡胸肉，牛油果切片摆在上面，淋剩余橄榄油。'],
      tip: '藜麦一次可多煮一些分装冷藏，3 天内吃完；鸡胸肉中心温度需达到 74°C 左右。'
    },
    {
      id: 'tomato_beef_brown_rice', name: '番茄炖牛肉配糙米饭', emoji: '🍅', theme: 'coral',
      meal: 'lunch', diets: ['balanced'], kcal: 595, protein: 43, carbs: 65, fat: 18, fiber: 8,
      tags: ['补铁', '高蛋白'], allergens: [],
      summary: '瘦牛肉提供血红素铁和蛋白质，番茄的酸甜让炖菜清爽不腻，配糙米正好补足碳水。',
      ingredients: [
        { name: '瘦牛肉', qty: 130, unit: 'g' }, { name: '糙米（干）', qty: 60, unit: 'g' },
        { name: '番茄', qty: 200, unit: 'g' }, { name: '土豆', qty: 80, unit: 'g' },
        { name: '胡萝卜', qty: 60, unit: 'g' }, { name: '洋葱', qty: 50, unit: 'g' },
        { name: '橄榄油', qty: 8, unit: 'g' }
      ],
      steps: ['糙米提前浸泡 30 分钟，煮熟备用；牛肉切块焯水去浮沫。', '锅中放橄榄油，炒香洋葱，加入牛肉、番茄和胡萝卜翻炒，再加没过食材的热水炖 40 分钟。', '最后加入土豆块再炖 15 分钟，用黑胡椒和少量盐调味，配糙米饭食用。'],
      tip: '牛肉选牛腱或牛里脊等瘦肉部位；炖煮时间够长才能软烂，牙口不好的人可延长 10 分钟。'
    },
    {
      id: 'steamed_sea_bass_grain_rice', name: '清蒸鲈鱼配杂粮饭与西兰花', emoji: '🐟', theme: 'sky',
      meal: 'lunch', diets: ['balanced'], kcal: 530, protein: 41, carbs: 60, fat: 14, fiber: 10,
      tags: ['低脂', '优质蛋白'], allergens: ['鱼', '大豆', '麸质'],
      summary: '清蒸鲈鱼肉质细嫩、脂肪较低，搭配杂粮饭与西兰花，是少油又满足的一餐。',
      ingredients: [
        { name: '鲈鱼', qty: 160, unit: 'g' }, { name: '杂粮米（干）', qty: 65, unit: 'g' },
        { name: '西兰花', qty: 150, unit: 'g' }, { name: '胡萝卜', qty: 50, unit: 'g' },
        { name: '姜丝', qty: 5, unit: 'g' }, { name: '蒸鱼豉油', qty: 10, unit: 'ml' },
        { name: '橄榄油', qty: 6, unit: 'g' }
      ],
      steps: ['杂粮米提前浸泡 30 分钟后煮熟；西兰花掰小朵焯水 1 分钟，胡萝卜切片。', '鲈鱼处理干净，表面划刀，铺姜丝，水开后大火蒸 8–10 分钟，确认鱼肉最厚处熟透。', '倒掉盘中腥水，淋蒸鱼豉油和少量热橄榄油，配杂粮饭和蔬菜食用。'],
      tip: '吃鱼时留意细刺；如果使用冷冻鱼，要彻底解冻并蒸到中心熟透，避免半生。'
    },

    /* ---------- 午餐 · 高蛋白 ---------- */
    {
      id: 'shrimp_broccoli_soba', name: '虾仁西兰花荞麦面', emoji: '🍤', theme: 'sky',
      meal: 'lunch', diets: ['balanced', 'high_protein'], kcal: 605, protein: 56, carbs: 62, fat: 15, fiber: 8,
      tags: ['高蛋白', '海鲜'], allergens: ['甲壳类', '麸质', '蛋', '大豆', '芝麻'],
      summary: '虾仁和鸡蛋提供高生物价蛋白，荞麦面与西兰花补充碳水和纤维，一碗就能吃得很完整。',
      ingredients: [
        { name: '虾仁', qty: 150, unit: 'g' }, { name: '荞麦面（干）', qty: 70, unit: 'g' },
        { name: '西兰花', qty: 150, unit: 'g' }, { name: '鸡蛋', qty: 2, unit: '个' },
        { name: '香油', qty: 5, unit: 'g' }, { name: '生抽', qty: 5, unit: 'ml' }
      ],
      steps: ['荞麦面按包装时间煮熟，捞出过凉水沥干；西兰花焯水 1 分钟。', '虾仁去虾线，少油煎至变色卷曲；鸡蛋煮熟后对半切开。', '面条拌入生抽和香油，铺上西兰花、虾仁和鸡蛋。'],
      tip: '荞麦面要看配料表：荞麦粉比例越高越好，对麸质过敏的人需选择标注“无麸质”的产品。'
    },
    {
      id: 'black_pepper_chicken_rice', name: '黑椒鸡腿糙米碗', emoji: '🍗', theme: 'amber',
      meal: 'lunch', diets: ['balanced', 'high_protein'], kcal: 615, protein: 51, carbs: 53, fat: 22, fiber: 8,
      tags: ['高蛋白', '饱腹'], allergens: ['大豆'],
      summary: '去皮鸡腿肉比鸡胸更嫩，搭配糙米、彩椒和毛豆，蛋白质与纤维都很扎实。',
      ingredients: [
        { name: '去皮鸡腿肉', qty: 160, unit: 'g' }, { name: '糙米（干）', qty: 60, unit: 'g' },
        { name: '彩椒', qty: 100, unit: 'g' }, { name: '洋葱', qty: 50, unit: 'g' },
        { name: '甜玉米粒', qty: 50, unit: 'g' }, { name: '毛豆仁', qty: 50, unit: 'g' },
        { name: '橄榄油', qty: 8, unit: 'g' }, { name: '黑胡椒碎', qty: 2, unit: 'g' }
      ],
      steps: ['糙米浸泡后煮熟；毛豆仁和玉米粒煮熟备用。', '鸡腿肉切块，用黑胡椒、少量生抽和盐腌 15 分钟，少油煎至表面焦香、内部熟透。', '原锅炒香洋葱和彩椒，加入鸡腿肉和少量水收汁，盛在糙米饭上，配毛豆与玉米。'],
      tip: '鸡腿去皮可以明显降低脂肪；腌制时用黑胡椒和蒜末替代部分酱料，减少额外钠摄入。'
    },
    {
      id: 'tuna_wholewheat_pasta_salad', name: '金枪鱼全麦意面沙拉', emoji: '🍝', theme: 'coral',
      meal: 'lunch', diets: ['balanced', 'high_protein'], kcal: 615, protein: 50, carbs: 75, fat: 13, fiber: 9,
      tags: ['高蛋白', '快手'], allergens: ['鱼', '麸质', '奶'],
      summary: '全麦意面配水浸金枪鱼和酸奶酱，比奶油酱意面清爽得多，蛋白质也足够。',
      ingredients: [
        { name: '全麦意面（干）', qty: 80, unit: 'g' }, { name: '水浸金枪鱼罐头', qty: 120, unit: 'g' },
        { name: '无糖希腊酸奶', qty: 80, unit: 'g' }, { name: '甜玉米粒', qty: 60, unit: 'g' },
        { name: '黄瓜', qty: 100, unit: 'g' }, { name: '小番茄', qty: 80, unit: 'g' },
        { name: '橄榄油', qty: 6, unit: 'g' }
      ],
      steps: ['意面按包装时间煮熟，捞出过凉水并沥干。', '金枪鱼沥干水分，黄瓜切丁，小番茄对半切开，玉米粒煮熟。', '酸奶、橄榄油、黑胡椒和少量盐调成酱汁，与所有食材拌匀。'],
      tip: '选“水浸”而不是“油浸”金枪鱼；每周鱼类摄入注意多样化，孕期或哺乳期请遵医嘱选择低汞鱼类。'
    },

    /* ---------- 午餐 · 素食为主 ---------- */
    {
      id: 'mushroom_tofu_grain_rice', name: '香菇豆腐杂粮饭', emoji: '🍄', theme: 'mint',
      meal: 'lunch', diets: ['balanced', 'vegetarian'], kcal: 610, protein: 37, carbs: 60, fat: 25, fiber: 12,
      tags: ['植物蛋白', '高纤维'], allergens: ['大豆'],
      summary: '北豆腐、香菇和毛豆组成植物蛋白组合，搭配杂粮饭和西兰花，饱腹又耐嚼。',
      ingredients: [
        { name: '北豆腐', qty: 240, unit: 'g' }, { name: '杂粮米（干）', qty: 60, unit: 'g' },
        { name: '香菇', qty: 100, unit: 'g' }, { name: '西兰花', qty: 120, unit: 'g' },
        { name: '毛豆仁', qty: 60, unit: 'g' }, { name: '橄榄油', qty: 8, unit: 'g' },
        { name: '生抽', qty: 5, unit: 'ml' }
      ],
      steps: ['杂粮米提前浸泡后煮熟；西兰花和毛豆仁焯熟。', '北豆腐切厚片，用不粘锅少油煎至两面金黄；香菇切片炒软。', '加生抽和少量水把豆腐、香菇焖 2 分钟，配杂粮饭、西兰花和毛豆食用。'],
      tip: '北豆腐的钙含量高于内酯豆腐；煎豆腐时用不粘锅可以少放油，避免高温久炸。'
    },
    {
      id: 'chickpea_spinach_curry', name: '鹰嘴豆豆腐菠菜咖喱配糙米', emoji: '🍛', theme: 'amber',
      meal: 'lunch', diets: ['balanced', 'vegetarian'], kcal: 725, protein: 35, carbs: 86, fat: 27, fiber: 20,
      tags: ['植物蛋白', '高纤维'], allergens: ['大豆'],
      summary: '鹰嘴豆和豆腐提供植物蛋白，菠菜补铁与叶酸，糙米替代白米让这顿咖喱更耐饿。',
      ingredients: [
        { name: '熟鹰嘴豆', qty: 180, unit: 'g' }, { name: '北豆腐', qty: 100, unit: 'g' },
        { name: '菠菜', qty: 150, unit: 'g' }, { name: '糙米（干）', qty: 50, unit: 'g' },
        { name: '番茄', qty: 150, unit: 'g' }, { name: '洋葱', qty: 50, unit: 'g' },
        { name: '轻椰浆', qty: 80, unit: 'ml' }, { name: '橄榄油', qty: 6, unit: 'g' },
        { name: '咖喱粉', qty: 5, unit: 'g' }, { name: '南瓜籽仁', qty: 10, unit: 'g' }
      ],
      steps: ['糙米提前浸泡后煮熟；鹰嘴豆如果是生的，需提前浸泡并彻底煮熟。', '锅中放橄榄油，炒香洋葱和咖喱粉，加入番茄、鹰嘴豆和豆腐块，倒入轻椰浆小火煮 8 分钟。', '放入菠菜煮软，用黑胡椒和少量盐调味，盖在糙米饭上，撒南瓜籽仁。'],
      tip: '菠菜先焯水可以去除部分草酸；咖喱粉按辣度少量添加，胃部敏感时选择不辣配方。'
    },
    {
      id: 'mushroom_tofu_steak_corn', name: '杏鲍菇豆腐排配西兰花玉米', emoji: '🥦', theme: 'mint',
      meal: 'lunch', diets: ['balanced', 'vegetarian'], kcal: 660, protein: 38, carbs: 70, fat: 25, fiber: 15,
      tags: ['植物蛋白', '饱腹'], allergens: ['大豆'],
      summary: '杏鲍菇的纤维感和豆腐排的口感很搭，配西兰花、玉米和毛豆，是颜色丰富的一盘素餐。',
      ingredients: [
        { name: '杏鲍菇', qty: 200, unit: 'g' }, { name: '北豆腐', qty: 180, unit: 'g' },
        { name: '西兰花', qty: 150, unit: 'g' }, { name: '甜玉米粒', qty: 100, unit: 'g' },
        { name: '毛豆仁', qty: 60, unit: 'g' }, { name: '糙米（干）', qty: 50, unit: 'g' },
        { name: '橄榄油', qty: 8, unit: 'g' }, { name: '生抽', qty: 10, unit: 'ml' }
      ],
      steps: ['糙米煮熟；西兰花、玉米粒和毛豆仁分别焯熟。', '杏鲍菇切厚片、北豆腐切排，不粘锅少油煎至两面微焦。', '加入生抽和少量水收汁，与糙米饭和蔬菜一起装盘。'],
      tip: '杏鲍菇煎之前用厨房纸吸干水分，更容易煎出香味；豆腐排翻面时用锅铲轻推，避免碎裂。'
    },

    /* ---------- 晚餐 · 均衡 ---------- */
    {
      id: 'steamed_cod_sweet_potato', name: '清蒸鳕鱼配红薯与西兰花', emoji: '🐟', theme: 'sky',
      meal: 'dinner', diets: ['balanced'], kcal: 530, protein: 42, carbs: 57, fat: 15, fiber: 11,
      tags: ['低脂', '优质蛋白'], allergens: ['鱼'],
      summary: '鳕鱼低脂高蛋白，红薯提供慢消化碳水，西兰花和牛油果补足蔬菜与好脂肪，晚餐清爽不寡淡。',
      ingredients: [
        { name: '鳕鱼', qty: 180, unit: 'g' }, { name: '红薯', qty: 180, unit: 'g' },
        { name: '西兰花', qty: 150, unit: 'g' }, { name: '牛油果', qty: 40, unit: 'g' },
        { name: '橄榄油', qty: 6, unit: 'g' }, { name: '柠檬汁', qty: 5, unit: 'ml' }
      ],
      steps: ['红薯洗净切块蒸 15–18 分钟至熟；西兰花焯水 1 分钟。', '鳕鱼擦干水分，放少量盐和柠檬汁，水开后大火蒸 7–9 分钟至熟。', '蒸好的鱼淋少量橄榄油，配红薯、西兰花和牛油果片。'],
      tip: '鳕鱼易熟，蒸过头会变柴；如果购买的是盐渍鳕鱼，要先充分脱盐并减少额外加盐。'
    },
    {
      id: 'winter_melon_pork_soup', name: '冬瓜瘦肉汤配杂粮饭', emoji: '🍲', theme: 'mint',
      meal: 'dinner', diets: ['balanced'], kcal: 475, protein: 37, carbs: 53, fat: 13, fiber: 9,
      tags: ['低脂', '暖胃'], allergens: ['芝麻'],
      summary: '冬瓜和瘦肉煮汤清淡鲜甜，配一小碗杂粮饭和蔬菜，晚餐既有饱腹感又不会太油腻。',
      ingredients: [
        { name: '猪里脊', qty: 120, unit: 'g' }, { name: '冬瓜', qty: 300, unit: 'g' },
        { name: '香菇', qty: 80, unit: 'g' }, { name: '杂粮米（干）', qty: 50, unit: 'g' },
        { name: '胡萝卜', qty: 60, unit: 'g' }, { name: '姜片', qty: 5, unit: 'g' },
        { name: '香油', qty: 5, unit: 'g' }
      ],
      steps: ['猪里脊切薄片，用少量盐和淀粉抓匀；冬瓜去皮切片，香菇和胡萝卜切片。', '锅中加水、姜片烧开，放入香菇和胡萝卜煮 5 分钟，再下冬瓜与肉片。', '肉片变色、冬瓜透明后关火，滴香油，配煮好的杂粮饭。'],
      tip: '瘦肉汤嘌呤相对较低但并非“零嘌呤”，痛风急性期或肾功能异常者请遵医嘱调整汤类和肉类摄入。'
    },
    {
      id: 'tomato_egg_tofu_rice', name: '番茄鸡蛋豆腐煲配糙米', emoji: '🍅', theme: 'coral',
      meal: 'dinner', diets: ['balanced'], kcal: 495, protein: 30, carbs: 42, fat: 23, fiber: 7,
      tags: ['家常', '素食可选'], allergens: ['蛋', '大豆'],
      summary: '番茄、鸡蛋和嫩豆腐煮成暖乎乎的煲，配一碗糙米，蛋白质和蔬菜都照顾到了。',
      ingredients: [
        { name: '鸡蛋', qty: 2, unit: '个' }, { name: '嫩豆腐', qty: 150, unit: 'g' },
        { name: '番茄', qty: 200, unit: 'g' }, { name: '菠菜', qty: 100, unit: 'g' },
        { name: '糙米（干）', qty: 40, unit: 'g' }, { name: '橄榄油', qty: 6, unit: 'g' }
      ],
      steps: ['糙米提前浸泡后煮熟；番茄切块，嫩豆腐切块焯水去豆腥。', '鸡蛋打散，少油炒至半凝固盛出；原锅炒番茄至出汁，加豆腐和少量水煮 3 分钟。', '放回鸡蛋和菠菜，轻轻翻匀，用盐调味，配糙米饭。'],
      tip: '豆腐和菠菜都是草酸或钙相关食材，正常饮食无需过度担心；有结石病史者请按医生建议安排。'
    },

    /* ---------- 晚餐 · 高蛋白 ---------- */
    {
      id: 'shrimp_tofu_pot', name: '虾仁豆腐煲', emoji: '🍤', theme: 'coral',
      meal: 'dinner', diets: ['balanced', 'high_protein'], kcal: 540, protein: 53, carbs: 41, fat: 18, fiber: 8,
      tags: ['高蛋白', '低脂'], allergens: ['甲壳类', '大豆'],
      summary: '虾仁、豆腐和香菇一锅煲到入味，蛋白质密度很高，搭配少量糙米和蔬菜就是完整晚餐。',
      ingredients: [
        { name: '虾仁', qty: 150, unit: 'g' }, { name: '北豆腐', qty: 180, unit: 'g' },
        { name: '香菇', qty: 80, unit: 'g' }, { name: '西兰花', qty: 150, unit: 'g' },
        { name: '糙米（干）', qty: 40, unit: 'g' }, { name: '橄榄油', qty: 6, unit: 'g' },
        { name: '生抽', qty: 5, unit: 'ml' }
      ],
      steps: ['糙米煮熟；西兰花焯水，香菇切片，北豆腐切块。', '虾仁去虾线，少油煎至变色；豆腐煎至表面微黄。', '加入香菇、虾仁、豆腐、生抽和少量热水焖 4 分钟，最后放西兰花拌匀，配糙米饭。'],
      tip: '对海鲜过敏的人不要尝试用替代品“少量试吃”；可咨询医生选择其他蛋白质来源。'
    },
    {
      id: 'chicken_meatball_corn_soup', name: '香菇鸡胸肉丸汤配玉米', emoji: '🍲', theme: 'amber',
      meal: 'dinner', diets: ['balanced', 'high_protein'], kcal: 545, protein: 50, carbs: 59, fat: 12, fiber: 11,
      tags: ['高蛋白', '暖胃'], allergens: ['蛋', '芝麻'],
      summary: '鸡胸肉做成的肉丸比整块肉更嫩，配香菇、玉米和菠菜，晚餐高蛋白又好消化。',
      ingredients: [
        { name: '鸡胸肉馅', qty: 160, unit: 'g' }, { name: '香菇', qty: 100, unit: 'g' },
        { name: '甜玉米', qty: 150, unit: 'g' }, { name: '菠菜', qty: 100, unit: 'g' },
        { name: '红薯', qty: 100, unit: 'g' }, { name: '蛋清', qty: 1, unit: '个' },
        { name: '香油', qty: 4, unit: 'g' }, { name: '姜末', qty: 3, unit: 'g' }
      ],
      steps: ['鸡胸肉馅加蛋清、姜末、少量盐和淀粉，顺一个方向搅打上劲，搓成小丸子。', '锅中水开后下玉米、红薯和香菇煮 6 分钟，再下肉丸煮至全部浮起并熟透。', '最后放菠菜煮软，关火滴香油，连汤带菜一起吃。'],
      tip: '肉丸中心要完全熟透；一次可以多做一些冷冻保存，忙碌的晚上直接煮汤更方便。'
    },
    {
      id: 'salmon_quinoa', name: '香煎三文鱼配藜麦', emoji: '🐠', theme: 'coral',
      meal: 'dinner', diets: ['balanced', 'high_protein'], kcal: 600, protein: 38, carbs: 46, fat: 29, fiber: 10,
      tags: ['优质脂肪', '高蛋白'], allergens: ['鱼'],
      summary: '三文鱼提供 Omega-3 脂肪酸和优质蛋白，藜麦、芦笋补充纤维与矿物质，是营养密度很高的一餐。',
      ingredients: [
        { name: '三文鱼', qty: 130, unit: 'g' }, { name: '藜麦（干）', qty: 50, unit: 'g' },
        { name: '芦笋', qty: 150, unit: 'g' }, { name: '牛油果', qty: 40, unit: 'g' },
        { name: '橄榄油', qty: 3, unit: 'g' }, { name: '柠檬汁', qty: 5, unit: 'ml' }
      ],
      steps: ['藜麦洗净后加水煮 15 分钟，关火焖 5 分钟；芦笋焯水或蒸 2 分钟。', '三文鱼擦干，平底锅放少量橄榄油，中火煎鱼皮面 2–3 分钟，翻面再煎 2 分钟至熟透。', '挤上柠檬汁，配藜麦、芦笋和牛油果食用。'],
      tip: '三文鱼需煎至中心不透明；如果使用冷冻鱼块，要彻底解冻并擦干，防止煎时出水。'
    },

    /* ---------- 晚餐 · 素食为主 ---------- */
    {
      id: 'chickpea_vegetable_soup', name: '鹰嘴豆蔬菜汤配全麦面包', emoji: '🥣', theme: 'amber',
      meal: 'dinner', diets: ['balanced', 'vegetarian'], kcal: 660, protein: 34, carbs: 91, fat: 18, fiber: 24,
      tags: ['植物蛋白', '高纤维'], allergens: ['麸质', '大豆'],
      summary: '鹰嘴豆和豆腐让蔬菜汤也有足够蛋白，番茄、胡萝卜和芹菜带来丰富纤维，配全麦面包很有满足感。',
      ingredients: [
        { name: '熟鹰嘴豆', qty: 180, unit: 'g' }, { name: '北豆腐', qty: 120, unit: 'g' },
        { name: '番茄', qty: 200, unit: 'g' }, { name: '胡萝卜', qty: 80, unit: 'g' },
        { name: '芹菜', qty: 80, unit: 'g' }, { name: '菠菜', qty: 100, unit: 'g' },
        { name: '全麦面包', qty: 2, unit: '片' }, { name: '橄榄油', qty: 6, unit: 'g' }
      ],
      steps: ['番茄切块，胡萝卜和芹菜切丁，北豆腐切小块。', '锅中放橄榄油，炒香番茄和胡萝卜，加入适量热水、鹰嘴豆和芹菜煮 10 分钟。', '放入豆腐和菠菜再煮 3 分钟，用黑胡椒和少量盐调味，配全麦面包。'],
      tip: '干鹰嘴豆需要提前浸泡 8 小时并彻底煮熟；使用罐头鹰嘴豆时选择无添加盐或低盐款并冲洗。'
    },
    {
      id: 'mushroom_steamed_egg', name: '香菇豆腐蒸蛋配玉米菠菜', emoji: '🍳', theme: 'violet',
      meal: 'dinner', diets: ['balanced', 'vegetarian'], kcal: 485, protein: 33, carbs: 36, fat: 23, fiber: 7,
      tags: ['植物蛋白', '暖胃'], allergens: ['蛋', '大豆', '芝麻'],
      summary: '豆腐与鸡蛋蒸成软嫩的蛋羹，香菇提鲜，玉米和菠菜补足碳水与蔬菜，晚餐轻盈好消化。',
      ingredients: [
        { name: '鸡蛋', qty: 2, unit: '个' }, { name: '嫩豆腐', qty: 200, unit: 'g' },
        { name: '香菇', qty: 100, unit: 'g' }, { name: '甜玉米粒', qty: 100, unit: 'g' },
        { name: '菠菜', qty: 100, unit: 'g' }, { name: '香油', qty: 4, unit: 'g' }
      ],
      steps: ['鸡蛋加等量温水打散过筛；嫩豆腐和香菇切小块放入碗中，倒入蛋液。', '水开后中火蒸 12 分钟，关火焖 2 分钟至蛋液完全凝固。', '玉米和菠菜分别煮熟，配蛋羹食用，淋少许香油和生抽。'],
      tip: '蒸蛋的火候比调料更重要：中小火、盖盘子，表面才细腻；香菇要彻底加热熟透。'
    },
    {
      id: 'pepper_tofu_rice', name: '彩椒豆腐炒糙米', emoji: '🫑', theme: 'violet',
      meal: 'dinner', diets: ['balanced', 'vegetarian'], kcal: 605, protein: 33, carbs: 67, fat: 23, fiber: 14,
      tags: ['植物蛋白', '高纤维'], allergens: ['大豆', '坚果'],
      summary: '豆腐、毛豆和腰果组成植物蛋白与好脂肪，彩椒和菠菜颜色丰富，和糙米一起炒比白米饭更耐饿。',
      ingredients: [
        { name: '北豆腐', qty: 160, unit: 'g' }, { name: '糙米（干）', qty: 50, unit: 'g' },
        { name: '彩椒', qty: 150, unit: 'g' }, { name: '甜玉米粒', qty: 80, unit: 'g' },
        { name: '菠菜', qty: 90, unit: 'g' }, { name: '毛豆仁', qty: 80, unit: 'g' },
        { name: '腰果', qty: 10, unit: 'g' }, { name: '橄榄油', qty: 6, unit: 'g' }
      ],
      steps: ['糙米提前浸泡后煮熟；毛豆仁和玉米粒煮熟，彩椒切丁，菠菜焯水挤干。', '北豆腐切小丁，不粘锅少油煎至表面微黄；加入彩椒、玉米、毛豆翻炒 2 分钟。', '倒入糙米饭和菠菜，用生抽和黑胡椒调味，最后撒上烤香的腰果。'],
      tip: '炒饭用隔夜糙米更粒粒分明；腰果整颗容易呛咳，儿童和老人食用时建议切碎。'
    }
  ];

  var SLEEP_FACTORS = [
    '入睡困难', '夜醒或早醒', '精神压力', '睡前刷手机',
    '咖啡或茶', '酒精', '运动太晚', '环境干扰'
  ];

  var SLEEP_QUALITY_LABELS = ['很差', '一般', '尚可', '不错', '很好'];

  /* 城市坐标用于 Open-Meteo 实时天气；当前为常用城市精选，可按需扩充。 */
  var CITIES = [
    { id: 'beijing', name: '北京', region: '华北', lat: 39.9042, lon: 116.4074 },
    { id: 'tianjin', name: '天津', region: '华北', lat: 39.3434, lon: 117.3616 },
    { id: 'shijiazhuang', name: '石家庄', region: '华北', lat: 38.0428, lon: 114.5149 },
    { id: 'taiyuan', name: '太原', region: '华北', lat: 37.8706, lon: 112.5489 },
    { id: 'hohhot', name: '呼和浩特', region: '华北', lat: 40.8424, lon: 111.7490 },
    { id: 'shenyang', name: '沈阳', region: '东北', lat: 41.8057, lon: 123.4315 },
    { id: 'dalian', name: '大连', region: '东北', lat: 38.9140, lon: 121.6147 },
    { id: 'changchun', name: '长春', region: '东北', lat: 43.8171, lon: 125.3235 },
    { id: 'harbin', name: '哈尔滨', region: '东北', lat: 45.8038, lon: 126.5349 },
    { id: 'shanghai', name: '上海', region: '华东', lat: 31.2304, lon: 121.4737 },
    { id: 'nanjing', name: '南京', region: '华东', lat: 32.0603, lon: 118.7969 },
    { id: 'suzhou', name: '苏州', region: '华东', lat: 31.2989, lon: 120.5853 },
    { id: 'hangzhou', name: '杭州', region: '华东', lat: 30.2741, lon: 120.1551 },
    { id: 'hefei', name: '合肥', region: '华东', lat: 31.8206, lon: 117.2272 },
    { id: 'fuzhou', name: '福州', region: '华东', lat: 26.0745, lon: 119.2965 },
    { id: 'xiamen', name: '厦门', region: '华东', lat: 24.4798, lon: 118.0894 },
    { id: 'nanchang', name: '南昌', region: '华东', lat: 28.6820, lon: 115.8579 },
    { id: 'jinan', name: '济南', region: '华东', lat: 36.6512, lon: 117.1201 },
    { id: 'qingdao', name: '青岛', region: '华东', lat: 36.0671, lon: 120.3826 },
    { id: 'zhengzhou', name: '郑州', region: '华中', lat: 34.7466, lon: 113.6253 },
    { id: 'wuhan', name: '武汉', region: '华中', lat: 30.5928, lon: 114.3055 },
    { id: 'changsha', name: '长沙', region: '华中', lat: 28.2282, lon: 112.9388 },
    { id: 'guangzhou', name: '广州', region: '华南', lat: 23.1291, lon: 113.2644 },
    { id: 'shenzhen', name: '深圳', region: '华南', lat: 22.5431, lon: 114.0579 },
    { id: 'nanning', name: '南宁', region: '华南', lat: 22.8170, lon: 108.3665 },
    { id: 'haikou', name: '海口', region: '华南', lat: 20.0440, lon: 110.1999 },
    { id: 'sanya', name: '三亚', region: '华南', lat: 18.2528, lon: 109.5119 },
    { id: 'chongqing', name: '重庆', region: '西南', lat: 29.5630, lon: 106.5516 },
    { id: 'chengdu', name: '成都', region: '西南', lat: 30.5728, lon: 104.0668 },
    { id: 'guiyang', name: '贵阳', region: '西南', lat: 26.6470, lon: 106.6302 },
    { id: 'kunming', name: '昆明', region: '西南', lat: 25.0389, lon: 102.7183 },
    { id: 'lhasa', name: '拉萨', region: '西南', lat: 29.6520, lon: 91.1721 },
    { id: 'xian', name: '西安', region: '西北', lat: 34.3416, lon: 108.9398 },
    { id: 'lanzhou', name: '兰州', region: '西北', lat: 36.0611, lon: 103.8343 },
    { id: 'xining', name: '西宁', region: '西北', lat: 36.6171, lon: 101.7782 },
    { id: 'yinchuan', name: '银川', region: '西北', lat: 38.4872, lon: 106.2309 },
    { id: 'urumqi', name: '乌鲁木齐', region: '西北', lat: 43.8256, lon: 87.6168 },
    { id: 'hongkong', name: '香港', region: '港澳台', lat: 22.3193, lon: 114.1694 },
    { id: 'macau', name: '澳门', region: '港澳台', lat: 22.1987, lon: 113.5439 },
    { id: 'taipei', name: '台北', region: '港澳台', lat: 25.0330, lon: 121.5654 }
  ];

  /* 实际摄入的快速估算食物库，每项代表一份常见份量。 */
  var QUICK_FOODS = [
    { id: 'rice', name: '米饭', group: '主食', serving: '1 碗（约 150g）', kcal: 195, protein: 4.3, carbs: 43, fat: 0.5, fiber: 0.6 },
    { id: 'mixed_rice', name: '杂粮饭', group: '主食', serving: '1 碗（约 150g）', kcal: 180, protein: 5, carbs: 38, fat: 1, fiber: 3 },
    { id: 'bread', name: '全麦面包', group: '主食', serving: '1 片（约 35g）', kcal: 90, protein: 4, carbs: 16, fat: 1.5, fiber: 2 },
    { id: 'sweet_potato', name: '红薯或玉米', group: '主食', serving: '1 份（约 150g）', kcal: 140, protein: 2.5, carbs: 32, fat: 0.4, fiber: 3.5 },
    { id: 'egg', name: '鸡蛋', group: '蛋白与豆奶', serving: '1 个', kcal: 78, protein: 6.3, carbs: 0.6, fat: 5.3, fiber: 0 },
    { id: 'soy_milk', name: '无糖豆浆', group: '蛋白与豆奶', serving: '1 杯（250ml）', kcal: 80, protein: 8, carbs: 4, fat: 4, fiber: 1 },
    { id: 'milk', name: '牛奶', group: '蛋白与豆奶', serving: '1 杯（250ml）', kcal: 120, protein: 8, carbs: 12, fat: 5, fiber: 0 },
    { id: 'yogurt', name: '无糖酸奶', group: '蛋白与豆奶', serving: '1 杯（约 150g）', kcal: 110, protein: 6, carbs: 10, fat: 4, fiber: 0 },
    { id: 'chicken', name: '鸡胸肉', group: '蛋白与豆奶', serving: '1 份（约 100g）', kcal: 165, protein: 31, carbs: 0, fat: 3.6, fiber: 0 },
    { id: 'tofu', name: '豆腐', group: '蛋白与豆奶', serving: '1 份（约 150g）', kcal: 120, protein: 13, carbs: 3, fat: 6.5, fiber: 1 },
    { id: 'meat_fish', name: '瘦肉或鱼虾', group: '蛋白与豆奶', serving: '1 份（约 100g）', kcal: 130, protein: 21, carbs: 0, fat: 4.5, fiber: 0 },
    { id: 'vegetables', name: '蔬菜', group: '蔬果', serving: '1 份（约 200g）', kcal: 60, protein: 4, carbs: 10, fat: 0.6, fiber: 4 },
    { id: 'fruit', name: '水果', group: '蔬果', serving: '1 份（约 150g）', kcal: 85, protein: 1, carbs: 21, fat: 0.3, fiber: 3 },
    { id: 'nuts', name: '坚果', group: '蔬果', serving: '1 小把（约 15g）', kcal: 90, protein: 3, carbs: 3, fat: 8, fiber: 1.5 },
    { id: 'milk_tea', name: '奶茶', group: '饮品与零食', serving: '1 杯（500ml）', kcal: 350, protein: 5, carbs: 55, fat: 12, fiber: 0 },
    { id: 'soft_drink', name: '含糖饮料', group: '饮品与零食', serving: '1 罐（330ml）', kcal: 140, protein: 0, carbs: 35, fat: 0, fiber: 0 },
    { id: 'fried_snack', name: '油炸食品或零食', group: '饮品与零食', serving: '1 份', kcal: 280, protein: 8, carbs: 25, fat: 16, fiber: 1 },
    { id: 'alcohol', name: '酒精饮料', group: '饮品与零食', serving: '1 份（啤酒 330ml）', kcal: 140, protein: 1.5, carbs: 11, fat: 0, fiber: 0 }
  ];

  var TIPS = [
    { tag: '吃动平衡', icon: 'drop', title: '训练后 30–60 分钟内，补一份碳水 + 优质蛋白', body: '比如一根香蕉配一杯无糖酸奶。及时补充能量，能让下一次训练状态更好。' },
    { tag: '恢复力', icon: 'moon', title: '睡眠，是最便宜的恢复手段', body: '今晚试着比平时早睡 30 分钟。肌肉是在休息时变强的，不是在训练时。' },
    { tag: '看趋势', icon: 'chart', title: '体重每天都会波动，别被某个数字绑架', body: '水分、睡眠和饮食都会影响体重。关注一周平均值和身体感受，比盯着单日数字更靠谱。' },
    { tag: '练前准备', icon: 'bolt', title: '训练前别做长时间静态拉伸', body: '用 3–5 分钟动态热身唤醒身体更合适。静态拉伸放到训练结束后，帮助身体慢下来。' },
    { tag: '心态', icon: 'heart', title: '如果今天很累，把强度降一档也算完成', body: '保持习惯比一次练狠更重要。愿意开始，就已经赢过了昨天的自己。' },
    { tag: '日常活动', icon: 'run', title: '训练之外，多走 2000 步也很有价值', body: '提前一站下车、接电话时站起来走一走，日常活动消耗对减脂和心肺同样重要。' }
  ];

  root.DK_DATA = {
    EXERCISES: EXERCISES,
    GOALS: GOALS,
    LEVELS: LEVELS,
    PLACES: PLACES,
    FOCUS_OPTIONS: FOCUS_OPTIONS,
    EQUIPMENT_LABELS: EQUIPMENT_LABELS,
    SCHEDULES: SCHEDULES,
    COURSE_CATEGORIES: COURSE_CATEGORIES,
    COURSES: COURSES,
    DISHES: DISHES,
    MEAL_META: MEAL_META,
    DIET_META: DIET_META,
    ACTIVITY_META: ACTIVITY_META,
    SLEEP_FACTORS: SLEEP_FACTORS,
    SLEEP_QUALITY_LABELS: SLEEP_QUALITY_LABELS,
    CITIES: CITIES,
    QUICK_FOODS: QUICK_FOODS,
    TIPS: TIPS
  };
})(typeof window !== 'undefined' ? window : globalThis);

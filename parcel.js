// Default view derived from the owned Parcel Note template. Imported scripts stay inert.
function parcelMarkup(){
const jp=["北海道", "青森", "岩手", "宮城", "秋田", "山形", "福島", "茨城", "栃木", "群馬", "埼玉", "千葉", "東京", "神奈川", "新潟", "富山", "石川", "福井", "山梨", "長野", "岐阜", "静岡", "愛知", "三重", "滋賀", "京都", "大阪", "兵庫", "奈良", "和歌山", "鳥取", "島根", "岡山", "広島", "山口", "徳島", "香川", "愛媛", "高知", "福岡", "佐賀", "長崎", "熊本", "大分", "宮崎", "鹿児島", "沖縄"],prices=[[840, 1150, 1480, 1810, 2160, 2500, 3060], [1270, 1580, 1960, 2290, 2930, 3300, 4670], [1550, 1880, 2220, 2570, 3220, 3610, 4970], [1750, 2080, 2410, 2750, 3420, 3800, 5830], [1910, 2240, 2590, 2920, 3610, 4000, 6040], [1930, 2260, 2740, 3080, 3670, 4060, 7130], [970, 1320, 1650, 2010, 2600, 3000, 3680], [1090, 1440, 1780, 2130, 2760, 3130, 4500], [1600, 1990, 2480, 2860, 3430, 3820, 5870], [1760, 2170, 2670, 3020, 3610, 4000, 6800], [1470, 1860, 2330, 2730, 3280, 3670, 5670], [1210, 1600, 2080, 2450, 3010, 3380, 5360]],routes=[[0, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 3, 3, 3, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 5], [1, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 6, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5], [1, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 6, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5], [1, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 6, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5], [1, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 6, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5], [1, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 6, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5], [1, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 6, 6, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 4, 4, 4, 4, 4, 4, 4, 5], [2, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 9], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 9], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 9], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 9], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 8], [2, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 2, 9], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 8], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 8], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 8], [3, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 7, 7, 1, 1, 1, 1, 1, 1, 1, 8], [4, 1, 1, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 7, 7, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 1, 1, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 7, 7, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 1, 1, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 7, 7, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 1, 1, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 7, 7, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 1, 1, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 1, 1, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 7, 7, 6, 6, 6, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 10], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 6, 7, 7, 7, 7, 7, 7, 7, 8], [4, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1, 1, 1, 1, 7, 7, 7, 1, 1, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 6, 0, 7, 7, 7, 7, 7, 7, 7, 8], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 0, 6, 6, 6, 6, 6, 6, 11], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 0, 6, 6, 6, 6, 6, 11], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 6, 0, 6, 6, 6, 6, 11], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 6, 6, 0, 6, 6, 6, 11], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 6, 6, 6, 0, 6, 6, 11], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 6, 6, 6, 6, 0, 6, 11], [4, 4, 4, 4, 4, 4, 4, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 2, 2, 1, 1, 1, 1, 7, 7, 7, 7, 7, 7, 6, 6, 6, 6, 6, 7, 7, 7, 7, 6, 6, 6, 6, 6, 6, 0, 11], [5, 5, 5, 5, 5, 5, 5, 8, 8, 8, 8, 8, 8, 8, 9, 9, 9, 9, 8, 9, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8, 10, 10, 10, 10, 10, 8, 8, 8, 8, 11, 11, 11, 11, 11, 11, 11, 0]];
const en='Hokkaido Aomori Iwate Miyagi Akita Yamagata Fukushima Ibaraki Tochigi Gunma Saitama Chiba Tokyo Kanagawa Niigata Toyama Ishikawa Fukui Yamanashi Nagano Gifu Shizuoka Aichi Mie Shiga Kyoto Osaka Hyogo Nara Wakayama Tottori Shimane Okayama Hiroshima Yamaguchi Tokushima Kagawa Ehime Kochi Fukuoka Saga Nagasaki Kumamoto Oita Miyazaki Kagoshima Okinawa'.split(' ')
const state={from:10,to:12,service:0,size:0,pay:0,drop:0,type:0,dark:true,ja:false}
const t=(e,j)=>state.ja?j:e
const yen=n=>'¥'+n.toLocaleString('en-US')
const post='https://www.post.japanpost.jp/'
function group(key,items,cls=''){
return '<div class="row '+cls+'">'+(key==='type'?[1,0]:items.map((_,i)=>i)).map(i=>'<button data-key="'+key+'" data-i="'+i+'" aria-pressed="'+(state[key]===i)+'">'+items[i]+'</button>').join('')+'</div>'}
function pref(k,label){return '<label>'+label+'<select id="'+k+'">'+t(en,jp).map((v,i)=>'<option value="'+i+'" '+(state[k]===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'}
function delivery(now=Date.now()){
 const {from,to,service,type}=state
 const jst=new Date(now+9*3600000)
 const island=from!==to&&[from,to].includes(46)
 const min=island||prices[routes[from][to]][0]>=1270?2:1
 const max=min+(island?2:1)+(service&&type?1:0)
 const fmt=new Intl.DateTimeFormat(t('en-US','ja-JP'),{timeZone:'UTC',month:'short',day:'numeric',weekday:'short'})
 const date=d=>fmt.format(jst.getTime()+d*86400000)
 return {ship:date(0),range:date(min)+t(' – ','〜')+date(max)+(island?'+':''),days:min+'–'+max+(island?'+':'')+t(' days','日')}
}
const themeLabel=state.dark?t('Use light mode','ライトモードに切り替え'):t('Use dark mode','ダークモードに切り替え')
const {from,to,service:l,size,pay,drop,type,ja}=state
const base=prices[routes[from][to]],cod=!l&&pay===2
const cost=l?(type?430:600):base[size]-120*drop+290*cod
const method=l?t('Letter Pack','レターパック')+t(type?' Light':' Plus',type?'ライト':'プラス'):t('Yu-Pack ','ゆうパック ')+[60,80,100,120,140,160,170][size]
const payments=t(['Hatsubarai','Chakubarai','Daibiki'],['発払','着払','代金引換'])
const dates=delivery();return `<header><b><svg width="30" height="32" viewBox="0 0 32 32"><path fill="#00856a" d="M1 8L16 1 31 8V24L16 31 1 24Z"/><path fill="none" stroke="white" stroke-width="2" d="M1 8L16 16 31 8M16 16V31M8 5L23 12V19"/></svg>Parcel Note</b><button id="theme" aria-label="${themeLabel}" title="${themeLabel}"><svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${state.dark?'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>':'<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>'}</svg></button><button id="lang">${t('日本語','English')}</button></header>
<section aria-live="polite"><div><small>${t('Shipping cost','送料') } · ${method}</small><strong>${yen(cost)}</strong>
${!l&&(drop||cod)?'<div class="breakdown">'+yen(base[size])+(drop?' − ¥120':'')+(cod?' + ¥290 COD':'')+'</div>':''}
<button id="copy">${t('Copy quote','見積もりをコピー')}</button></div>
<svg viewBox="0 0 168 125" aria-hidden="true"><circle cx="94" cy="61" r="56" fill="#24545a"/><path stroke="#81dcb9" stroke-width="3" stroke-linecap="round" d="M7 100H161M8 65H29M16 76H33M22 54H33"/><rect x="36" y="34" width="76" height="58" rx="6" fill="#a2edcc"/><path fill="#4cc59f" d="M112 49H133L153 73V92H112Z"/><path fill="#153d46" d="M118 55H131L143 71H118Z"/><path fill="#fff" d="M35 81H153V92H35Z"/><path fill="#ffbc6d" d="M59 55L74 48 89 55V71L74 78 59 71Z"/><path fill="none" stroke="#996035" stroke-width="1.6" d="M59 55L74 63 89 55M74 63V78M67 51L82 59V65"/><g fill="#14303b" stroke="#dcf7ec" stroke-width="4"><circle cx="57" cy="92" r="9"/><circle cx="130" cy="92" r="9"/></g><path fill="#ffc56e" d="M130 9Q130 22 142 22Q130 22 130 35Q130 22 118 22Q130 22 130 9"/></svg></section>
<article><div class=row>${pref('from',t('From','発送元'))}<span class=arrow>→</span>${pref('to',t('To','発送先'))}</div>

<h3>${t('Service','配送方法')}</h3>${group('service',t(['Yu-Pack','Letter Pack'],['ゆうパック','レターパック']))}
${l?`<h3>${t('Envelope','専用封筒')} <span>A4 · 4 kg ${t('max','以内')}</span></h3>${group('type',t(['Plus · ¥600','Light · ¥430'],['プラス ¥600','ライト ¥430']))}<p>${type?t('Up to 3 cm thick. Drop-off only.','厚さ3cm以内。ポスト投函または窓口のみ。'):t('No thickness limit if sealed. Pickup available.','封ができれば厚さ制限なし。集荷可能。')} ${t('Hatsubarai only. No drop-off discount.','発払のみ。持込割引なし。')}</p>`:
`<h3>${t('Size','サイズ')} <span>${t('L + W + H (cm) · up to 25 kg','縦＋横＋高さ（cm）・25kg以内')}</span></h3>${group('size',[60,80,100,120,140,160,170],'sizes')}
<h3>${t('Payment','支払い方法')}</h3>${group('pay',payments)}
<p>${t(['Sender pays postage upfront.','Recipient pays postage on delivery.','Includes ¥290 COD fee. Excludes goods, remittance and stamp fees. For amounts over ¥300,000, extra security is required.'],['差出人が送料を先払い。','受取人が配達時に送料を支払います。','代金引換手数料290円込み。商品代・送金手数料・印紙代は別。引換額30万円超はセキュリティサービスが必要です。'])[pay]}</p>
<h3>${t('Handover','差し出し方法')}</h3>${group('drop',t(['Pickup','Drop-off −¥120'],['集荷','持ち込み −120円']))}`}
<aside><div class=row><b>${t('Est. delivery','お届け目安')}</b><a target="_blank" href="${post}send/deli_days/index.html">${t('Check ZIP ↗','郵便番号で確認 ↗')}</a></div>
<div aria-live="polite"><b id="arrival" style="display:block;font-size:19px;margin:9px 0">${dates.range}</b><div id="dispatch">If shipped today · ${dates.ship} · ${dates.days}</div></div>
<p>${t('Rough estimate by fare zone. Timing varies by postal code and island routes. The Light estimate allows one extra day.','運賃区分による独自の概算です。郵便番号・離島などで変動します。ライトは目安の上限に1日加算しています。')}</p></aside></article>
<footer>Japan Post · ${t('Unofficial calculator','非公式計算ツール')}<a href="${post}service/you_pack/charge/ichiran/${String(from+1).padStart(2,'0')}.html">Yu-Pack ↗</a><a href="${post}service/letterpack/">Letter Pack ↗</a><a href="${post}service/fuka_service/daibiki/">COD ↗</a><p lang="ja" style="width:100%;text-align:center;text-wrap:balance;word-break:keep-all;overflow-wrap:anywhere;font-size:12px">🌱GPT-6.3 Astra / Hiroki Kawano a.k.a. ぴっきぃ</p></footer>`
}

function prepareParcel(page){
 const main=page.querySelector('main#app')
 if(!main||!Array.from(page.querySelectorAll('script')).some(s=>s.textContent.includes('localStorage.parcelNote')&&s.textContent.includes('app.innerHTML=')))return
 if(!main.childElementCount)main.innerHTML=parcelMarkup()
 main.dataset.name=main.dataset.name||'Parcel Note'
 for(const s of page.querySelectorAll('script'))if(s.textContent.includes('/cdn-cgi/challenge-platform/'))s.remove()
}

// Replay explicit text and style edits after the calculator refreshes its UI.
function parcelReplay(changes){
 const drawOriginal=draw
 draw=function(){
  drawOriginal()
  for(const [selector,property,value,old] of changes){
   const target=document.querySelector(selector)
   if(!target)continue
   if(property==='text'){
    const node=Array.from(target.childNodes).find(n=>n.nodeType===3&&n.data===old)
    if(node)node.data=value
   }else target.style.setProperty(property,value,'important')
  }
 }
 draw()
}
function syncParcel(page){
 const main=page.querySelector('main#app[data-name]')
 if(!main||!page.querySelector('script:not([src])')||!Array.from(page.querySelectorAll('script')).some(s=>s.textContent.includes('localStorage.parcelNote')))return
 const original=page.createElement('main')
 original.innerHTML=parcelMarkup()
 const changes=[]
 function compare(a,b,path){
  if(!b||a.localName!==b.localName)return
  for(let i=0;i<b.style.length;i++){
   const key=b.style[i],value=b.style.getPropertyValue(key)
   if(a.style.getPropertyValue(key)!==value)changes.push([path,key,value])
  }
  const text=e=>Array.from(e.childNodes).filter(n=>n.nodeType===3)
  const newer=text(b)
  if(!['arrival','dispatch'].includes(b.id))text(a).forEach((n,i)=>{
   if(newer[i]&&n.data!==newer[i].data)changes.push([path,'text',newer[i].data,n.data])
  })
  Array.from(a.children).forEach((child,i)=>compare(child,b.children[i],path+' > '+child.localName+':nth-child('+(i+1)+')'))
 }
 compare(original,main,'main#app')
 page.querySelector('script[data-forma-parcel]')?.remove()
 if(changes.length){
  const script=page.createElement('script')
  script.dataset.formaParcel=''
  script.textContent=';('+parcelReplay.toString()+')('+JSON.stringify(changes).replaceAll('<','\\u003c')+');'
  page.body.append(script)
 }
}

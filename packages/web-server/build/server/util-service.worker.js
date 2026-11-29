const require_rolldown_runtime = require("./rolldown-runtime.js");
const require_worker = require("./worker.js");
const require_nodejs = require("./nodejs.js");
let node_events = require("node:events");
let node_fs = require("node:fs");
let node_fs_promises = require("node:fs/promises");
let node_path = require("node:path");
let node_stream = require("node:stream");
let node_os = require("node:os");
const require_char = require("./char.js");
node_fs = require_rolldown_runtime.__toESM(node_fs, 1);
let node_path$1 = require_rolldown_runtime.__toESM(node_path, 1);
node_path = require_rolldown_runtime.__toESM(node_path);
// ../app/modules/worker/utilService/shared/simplify-chinese-main/chinese.js
var simplified = "万与丑专业丛东丝丢两严丧个丬丰临为丽举么义乌乐乔习乡书买乱争于亏云亘亚产亩亲亵亸亿仅从仑仓仪们价众优伙会伛伞伟传伤伥伦伧伪伫体余佣佥侠侣侥侦侧侨侩侪侬俣俦俨俩俪俭债倾偬偻偾偿傥傧储傩儿兑兖党兰关兴兹养兽冁内冈册写军农冢冯冲决况冻净凄凉凌减凑凛几凤凫凭凯击凼凿刍划刘则刚创删别刬刭刽刿剀剂剐剑剥剧劝办务劢动励劲劳势勋勐勚匀匦匮区医华协单卖卢卤卧卫却卺厂厅历厉压厌厍厕厢厣厦厨厩厮县参叆叇双发变叙叠叶号叹叽吁后吓吕吗吣吨听启吴呒呓呕呖呗员呙呛呜咏咔咙咛咝咤咴咸哌响哑哒哓哔哕哗哙哜哝哟唛唝唠唡唢唣唤呼啧啬啭啮啰啴啸喷喽喾嗫嗳嘘嘤嘱噜噼嚣嚯团园囱围囵国图圆圣圹场坂坏块坚坛坜坝坞坟坠垄垅垆垒垦垧垩垫垭垯垱垲垴埘埙埚埝埯堑堕塆墙壮声壳壶壸处备复够头夸夹夺奁奂奋奖奥妆妇妈妩妪妫姗姜娄娅娆娇娈娱娲娴婳婴婵婶媪嫒嫔嫱嬷孙学孪宁宝实宠审宪宫宽宾寝对寻导寿将尔尘尧尴尸尽层屃屉届属屡屦屿岁岂岖岗岘岙岚岛岭岳岽岿峃峄峡峣峤峥峦崂崃崄崭嵘嵚嵛嵝嵴巅巩巯币帅师帏帐帘帜带帧帮帱帻帼幂幞干并广庄庆庐庑库应庙庞废庼廪开异弃张弥弪弯弹强归当录彟彦彻径徕御忆忏忧忾怀态怂怃怄怅怆怜总怼怿恋恳恶恸恹恺恻恼恽悦悫悬悭悯惊惧惨惩惫惬惭惮惯愍愠愤愦愿慑慭憷懑懒懔戆戋戏戗战戬户扎扑扦执扩扪扫扬扰抚抛抟抠抡抢护报担拟拢拣拥拦拧拨择挂挚挛挜挝挞挟挠挡挢挣挤挥挦捞损捡换捣据捻掳掴掷掸掺掼揸揽揿搀搁搂搅携摄摅摆摇摈摊撄撑撵撷撸撺擞攒敌敛数斋斓斗斩断无旧时旷旸昙昼昽显晋晒晓晔晕晖暂暧札术朴机杀杂权条来杨杩杰极构枞枢枣枥枧枨枪枫枭柜柠柽栀栅标栈栉栊栋栌栎栏树栖样栾桊桠桡桢档桤桥桦桧桨桩梦梼梾检棂椁椟椠椤椭楼榄榇榈榉槚槛槟槠横樯樱橥橱橹橼檐檩欢欤欧歼殁殇残殒殓殚殡殴毁毂毕毙毡毵氇气氢氩氲汇汉污汤汹沓沟没沣沤沥沦沧沨沩沪沵泞泪泶泷泸泺泻泼泽泾洁洒洼浃浅浆浇浈浉浊测浍济浏浐浑浒浓浔浕涂涌涛涝涞涟涠涡涢涣涤润涧涨涩淀渊渌渍渎渐渑渔渖渗温游湾湿溃溅溆溇滗滚滞滟滠满滢滤滥滦滨滩滪漤潆潇潋潍潜潴澜濑濒灏灭灯灵灾灿炀炉炖炜炝点炼炽烁烂烃烛烟烦烧烨烩烫烬热焕焖焘煅煳爱爷牍牦牵牺犊犟状犷犸犹狈狍狝狞独狭狮狯狰狱狲猃猎猕猡猪猫猬献獭玑玙玚玛玮环现玱玺珉珏珐珑珰珲琎琏琐琼瑶瑷璇璎瓒瓮瓯电画畅畲畴疖疗疟疠疡疬疮疯疱疴痈痉痒痖痨痪痫痴瘅瘆瘗瘘瘪瘫瘾瘿癞癣癫癯皑皱皲盏盐监盖盗盘眍眦眬睁睐睑瞒瞩矫矶矾矿砀码砖砗砚砜砺砻砾础硁硅硕硖硗硙硚确硷碍碛碜碱碹磙礼祎祢祯祷祸禀禄禅离秃秆种积称秽秾稆税稣稳穑穷窃窍窑窜窝窥窦窭竖竞笃笋笔笕笺笼笾筑筚筛筜筝筹签简箓箦箧箨箩箪箫篑篓篮篱簖籁籴类籼粜粝粤粪粮糁糇紧絷纟纠纡红纣纤纥约级纨纩纪纫纬纭纮纯纰纱纲纳纴纵纶纷纸纹纺纻纼纽纾线绀绁绂练组绅细织终绉绊绋绌绍绎经绐绑绒结绔绕绖绗绘给绚绛络绝绞统绠绡绢绣绤绥绦继绨绩绪绫绬续绮绯绰绱绲绳维绵绶绷绸绹绺绻综绽绾绿缀缁缂缃缄缅缆缇缈缉缊缋缌缍缎缏缐缑缒缓缔缕编缗缘缙缚缛缜缝缞缟缠缡缢缣缤缥缦缧缨缩缪缫缬缭缮缯缰缱缲缳缴缵罂网罗罚罢罴羁羟羡翘翙翚耢耧耸耻聂聋职聍联聩聪肃肠肤肷肾肿胀胁胆胜胧胨胪胫胶脉脍脏脐脑脓脔脚脱脶脸腊腌腘腭腻腼腽腾膑臜舆舣舰舱舻艰艳艹艺节芈芗芜芦苁苇苈苋苌苍苎苏苘苹茎茏茑茔茕茧荆荐荙荚荛荜荞荟荠荡荣荤荥荦荧荨荩荪荫荬荭荮药莅莜莱莲莳莴莶获莸莹莺莼萚萝萤营萦萧萨葱蒇蒉蒋蒌蓝蓟蓠蓣蓥蓦蔷蔹蔺蔼蕲蕴薮藁藓虏虑虚虫虬虮虽虾虿蚀蚁蚂蚕蚝蚬蛊蛎蛏蛮蛰蛱蛲蛳蛴蜕蜗蜡蝇蝈蝉蝎蝼蝾螀螨蟏衅衔补衬衮袄袅袆袜袭袯装裆裈裢裣裤裥褛褴襁襕见观觃规觅视觇览觉觊觋觌觍觎觏觐觑觞触觯詟誉誊讠计订讣认讥讦讧讨让讪讫训议讯记讱讲讳讴讵讶讷许讹论讻讼讽设访诀证诂诃评诅识诇诈诉诊诋诌词诎诏诐译诒诓诔试诖诗诘诙诚诛诜话诞诟诠诡询诣诤该详诧诨诩诪诫诬语诮误诰诱诲诳说诵诶请诸诹诺读诼诽课诿谀谁谂调谄谅谆谇谈谊谋谌谍谎谏谐谑谒谓谔谕谖谗谘谙谚谛谜谝谞谟谠谡谢谣谤谥谦谧谨谩谪谫谬谭谮谯谰谱谲谳谴谵谶谷豮贝贞负贠贡财责贤败账货质贩贪贫贬购贮贯贰贱贲贳贴贵贶贷贸费贺贻贼贽贾贿赀赁赂赃资赅赆赇赈赉赊赋赌赍赎赏赐赑赒赓赔赕赖赗赘赙赚赛赜赝赞赟赠赡赢赣赪赵赶趋趱趸跃跄跖跞践跶跷跸跹跻踊踌踪踬踯蹑蹒蹰蹿躏躜躯车轧轨轩轪轫转轭轮软轰轱轲轳轴轵轶轷轸轹轺轻轼载轾轿辀辁辂较辄辅辆辇辈辉辊辋辌辍辎辏辐辑辒输辔辕辖辗辘辙辚辞辩辫边辽达迁过迈运还这进远违连迟迩迳迹适选逊递逦逻遗遥邓邝邬邮邹邺邻郁郄郏郐郑郓郦郧郸酝酦酱酽酾酿释里鉅鉴銮錾钆钇针钉钊钋钌钍钎钏钐钑钒钓钔钕钖钗钘钙钚钛钝钞钟钠钡钢钣钤钥钦钧钨钩钪钫钬钭钮钯钰钱钲钳钴钵钶钷钸钹钺钻钼钽钾钿铀铁铂铃铄铅铆铈铉铊铋铍铎铏铐铑铒铕铗铘铙铚铛铜铝铞铟铠铡铢铣铤铥铦铧铨铪铫铬铭铮铯铰铱铲铳铴铵银铷铸铹铺铻铼铽链铿销锁锂锃锄锅锆锇锈锉锊锋锌锍锎锏锐锑锒锓锔锕锖锗错锚锜锞锟锠锡锢锣锤锥锦锨锩锫锬锭键锯锰锱锲锳锴锵锶锷锸锹锺锻锼锽锾锿镀镁镂镃镆镇镈镉镊镌镍镎镏镐镑镒镕镖镗镙镚镛镜镝镞镟镠镡镢镣镤镥镦镧镨镩镪镫镬镭镮镯镰镱镲镳镴镶长门闩闪闫闬闭问闯闰闱闳间闵闶闷闸闹闺闻闼闽闾闿阀阁阂阃阄阅阆阇阈阉阊阋阌阍阎阏阐阑阒阓阔阕阖阗阘阙阚阛队阳阴阵阶际陆陇陈陉陕陧陨险随隐隶隽难雏雠雳雾霁霉霭靓静靥鞑鞒鞯鞴韦韧韨韩韪韫韬韵页顶顷顸项顺须顼顽顾顿颀颁颂颃预颅领颇颈颉颊颋颌颍颎颏颐频颒颓颔颕颖颗题颙颚颛颜额颞颟颠颡颢颣颤颥颦颧风飏飐飑飒飓飔飕飖飗飘飙飚飞飨餍饤饥饦饧饨饩饪饫饬饭饮饯饰饱饲饳饴饵饶饷饸饹饺饻饼饽饾饿馀馁馂馃馄馅馆馇馈馉馊馋馌馍馎馏馐馑馒馓馔馕马驭驮驯驰驱驲驳驴驵驶驷驸驹驺驻驼驽驾驿骀骁骂骃骄骅骆骇骈骉骊骋验骍骎骏骐骑骒骓骔骕骖骗骘骙骚骛骜骝骞骟骠骡骢骣骤骥骦骧髅髋髌鬓魇魉鱼鱽鱾鱿鲀鲁鲂鲄鲅鲆鲇鲈鲉鲊鲋鲌鲍鲎鲏鲐鲑鲒鲓鲔鲕鲖鲗鲘鲙鲚鲛鲜鲝鲞鲟鲠鲡鲢鲣鲤鲥鲦鲧鲨鲩鲪鲫鲬鲭鲮鲯鲰鲱鲲鲳鲴鲵鲶鲷鲸鲹鲺鲻鲼鲽鲾鲿鳀鳁鳂鳃鳄鳅鳆鳇鳈鳉鳊鳋鳌鳍鳎鳏鳐鳑鳒鳓鳔鳕鳖鳗鳘鳙鳛鳜鳝鳞鳟鳠鳡鳢鳣鸟鸠鸡鸢鸣鸤鸥鸦鸧鸨鸩鸪鸫鸬鸭鸮鸯鸰鸱鸲鸳鸴鸵鸶鸷鸸鸹鸺鸻鸼鸽鸾鸿鹀鹁鹂鹃鹄鹅鹆鹇鹈鹉鹊鹋鹌鹍鹎鹏鹐鹑鹒鹓鹔鹕鹖鹗鹘鹚鹛鹜鹝鹞鹟鹠鹡鹢鹣鹤鹥鹦鹧鹨鹩鹪鹫鹬鹭鹯鹰鹱鹲鹳鹴鹾麦麸黄黉黡黩黪黾鼋鼌鼍鼗鼹齄齐齑齿龀龁龂龃龄龅龆龇龈龉龊龋龌龙龚龛龟志制咨系范尝准闲拼";
var traditional = "萬與醜專業叢東絲丟兩嚴喪個爿豐臨為麗舉麼義烏樂喬習鄉書買亂爭於虧雲亙亞產畝親褻嚲億僅從侖倉儀們價眾優夥會傴傘偉傳傷倀倫傖偽佇體餘傭僉俠侶僥偵側僑儈儕儂俁儔儼倆儷儉債傾傯僂僨償儻儐儲儺兒兌兗黨蘭關興茲養獸囅內岡冊寫軍農塚馮衝決況凍淨淒涼淩減湊凜幾鳳鳧憑凱擊氹鑿芻劃劉則剛創刪別剗剄劊劌剴劑剮劍剝劇勸辦務勱動勵勁勞勢勳猛勩勻匭匱區醫華協單賣盧鹵臥衛卻巹廠廳曆厲壓厭厙廁廂厴廈廚廄廝縣參靉靆雙發變敘疊葉號歎嘰籲後嚇呂嗎唚噸聽啟吳嘸囈嘔嚦唄員咼嗆嗚詠哢嚨嚀噝吒噅鹹呱響啞噠嘵嗶噦嘩噲嚌噥喲嘜嗊嘮啢嗩唕喚唿嘖嗇囀齧囉嘽嘯噴嘍嚳囁噯噓嚶囑嚕劈囂謔團園囪圍圇國圖圓聖壙場阪壞塊堅壇壢壩塢墳墜壟壟壚壘墾坰堊墊埡墶壋塏堖塒塤堝墊垵塹墮壪牆壯聲殼壺壼處備複夠頭誇夾奪奩奐奮獎奧妝婦媽嫵嫗媯姍薑婁婭嬈嬌孌娛媧嫻嫿嬰嬋嬸媼嬡嬪嬙嬤孫學孿寧寶實寵審憲宮寬賓寢對尋導壽將爾塵堯尷屍盡層屭屜屆屬屢屨嶼歲豈嶇崗峴嶴嵐島嶺嶽崠巋嶨嶧峽嶢嶠崢巒嶗崍嶮嶄嶸嶔崳嶁脊巔鞏巰幣帥師幃帳簾幟帶幀幫幬幘幗冪襆幹並廣莊慶廬廡庫應廟龐廢廎廩開異棄張彌弳彎彈強歸當錄彠彥徹徑徠禦憶懺憂愾懷態慫憮慪悵愴憐總懟懌戀懇惡慟懨愷惻惱惲悅愨懸慳憫驚懼慘懲憊愜慚憚慣湣慍憤憒願懾憖怵懣懶懍戇戔戲戧戰戩戶紮撲扡執擴捫掃揚擾撫拋摶摳掄搶護報擔擬攏揀擁攔擰撥擇掛摯攣掗撾撻挾撓擋撟掙擠揮撏撈損撿換搗據撚擄摑擲撣摻摜摣攬撳攙擱摟攪攜攝攄擺搖擯攤攖撐攆擷擼攛擻攢敵斂數齋斕鬥斬斷無舊時曠暘曇晝曨顯晉曬曉曄暈暉暫曖劄術樸機殺雜權條來楊榪傑極構樅樞棗櫪梘棖槍楓梟櫃檸檉梔柵標棧櫛櫳棟櫨櫟欄樹棲樣欒棬椏橈楨檔榿橋樺檜槳樁夢檮棶檢欞槨櫝槧欏橢樓欖櫬櫚櫸檟檻檳櫧橫檣櫻櫫櫥櫓櫞簷檁歡歟歐殲歿殤殘殞殮殫殯毆毀轂畢斃氈毿氌氣氫氬氳彙漢汙湯洶遝溝沒灃漚瀝淪滄渢溈滬濔濘淚澩瀧瀘濼瀉潑澤涇潔灑窪浹淺漿澆湞溮濁測澮濟瀏滻渾滸濃潯濜塗湧濤澇淶漣潿渦溳渙滌潤澗漲澀澱淵淥漬瀆漸澠漁瀋滲溫遊灣濕潰濺漵漊潷滾滯灩灄滿瀅濾濫灤濱灘澦濫瀠瀟瀲濰潛瀦瀾瀨瀕灝滅燈靈災燦煬爐燉煒熗點煉熾爍爛烴燭煙煩燒燁燴燙燼熱煥燜燾煆糊愛爺牘犛牽犧犢強狀獷獁猶狽麅獮獰獨狹獅獪猙獄猻獫獵獼玀豬貓蝟獻獺璣璵瑒瑪瑋環現瑲璽瑉玨琺瓏璫琿璡璉瑣瓊瑤璦璿瓔瓚甕甌電畫暢佘疇癤療瘧癘瘍鬁瘡瘋皰屙癰痙癢瘂癆瘓癇癡癉瘮瘞瘺癟癱癮癭癩癬癲臒皚皺皸盞鹽監蓋盜盤瞘眥矓睜睞瞼瞞矚矯磯礬礦碭碼磚硨硯碸礪礱礫礎硜矽碩硤磽磑礄確鹼礙磧磣堿镟滾禮禕禰禎禱禍稟祿禪離禿稈種積稱穢穠穭稅穌穩穡窮竊竅窯竄窩窺竇窶豎競篤筍筆筧箋籠籩築篳篩簹箏籌簽簡籙簀篋籜籮簞簫簣簍籃籬籪籟糴類秈糶糲粵糞糧糝餱緊縶糸糾紆紅紂纖紇約級紈纊紀紉緯紜紘純紕紗綱納紝縱綸紛紙紋紡紵紖紐紓線紺絏紱練組紳細織終縐絆紼絀紹繹經紿綁絨結絝繞絰絎繪給絢絳絡絕絞統綆綃絹繡綌綏絛繼綈績緒綾緓續綺緋綽緔緄繩維綿綬繃綢綯綹綣綜綻綰綠綴緇緙緗緘緬纜緹緲緝縕繢緦綞緞緶線緱縋緩締縷編緡緣縉縛縟縝縫縗縞纏縭縊縑繽縹縵縲纓縮繆繅纈繚繕繒韁繾繰繯繳纘罌網羅罰罷羆羈羥羨翹翽翬耮耬聳恥聶聾職聹聯聵聰肅腸膚膁腎腫脹脅膽勝朧腖臚脛膠脈膾髒臍腦膿臠腳脫腡臉臘醃膕齶膩靦膃騰臏臢輿艤艦艙艫艱豔艸藝節羋薌蕪蘆蓯葦藶莧萇蒼苧蘇檾蘋莖蘢蔦塋煢繭荊薦薘莢蕘蓽蕎薈薺蕩榮葷滎犖熒蕁藎蓀蔭蕒葒葤藥蒞蓧萊蓮蒔萵薟獲蕕瑩鶯蓴蘀蘿螢營縈蕭薩蔥蕆蕢蔣蔞藍薊蘺蕷鎣驀薔蘞藺藹蘄蘊藪槁蘚虜慮虛蟲虯蟣雖蝦蠆蝕蟻螞蠶蠔蜆蠱蠣蟶蠻蟄蛺蟯螄蠐蛻蝸蠟蠅蟈蟬蠍螻蠑螿蟎蠨釁銜補襯袞襖嫋褘襪襲襏裝襠褌褳襝褲襇褸襤繈襴見觀覎規覓視覘覽覺覬覡覿覥覦覯覲覷觴觸觶讋譽謄訁計訂訃認譏訐訌討讓訕訖訓議訊記訒講諱謳詎訝訥許訛論訩訟諷設訪訣證詁訶評詛識詗詐訴診詆謅詞詘詔詖譯詒誆誄試詿詩詰詼誠誅詵話誕詬詮詭詢詣諍該詳詫諢詡譸誡誣語誚誤誥誘誨誑說誦誒請諸諏諾讀諑誹課諉諛誰諗調諂諒諄誶談誼謀諶諜謊諫諧謔謁謂諤諭諼讒諮諳諺諦謎諞諝謨讜謖謝謠謗諡謙謐謹謾謫譾謬譚譖譙讕譜譎讞譴譫讖穀豶貝貞負貟貢財責賢敗賬貨質販貪貧貶購貯貫貳賤賁貰貼貴貺貸貿費賀貽賊贄賈賄貲賃賂贓資賅贐賕賑賚賒賦賭齎贖賞賜贔賙賡賠賧賴賵贅賻賺賽賾贗讚贇贈贍贏贛赬趙趕趨趲躉躍蹌蹠躒踐躂蹺蹕躚躋踴躊蹤躓躑躡蹣躕躥躪躦軀車軋軌軒軑軔轉軛輪軟轟軲軻轤軸軹軼軤軫轢軺輕軾載輊轎輈輇輅較輒輔輛輦輩輝輥輞輬輟輜輳輻輯轀輸轡轅轄輾轆轍轔辭辯辮邊遼達遷過邁運還這進遠違連遲邇逕跡適選遜遞邐邏遺遙鄧鄺鄔郵鄒鄴鄰鬱郤郟鄶鄭鄆酈鄖鄲醞醱醬釅釃釀釋裏钜鑒鑾鏨釓釔針釘釗釙釕釷釺釧釤鈒釩釣鍆釹鍚釵鈃鈣鈈鈦鈍鈔鍾鈉鋇鋼鈑鈐鑰欽鈞鎢鉤鈧鈁鈥鈄鈕鈀鈺錢鉦鉗鈷缽鈳鉕鈽鈸鉞鑽鉬鉭鉀鈿鈾鐵鉑鈴鑠鉛鉚鈰鉉鉈鉍鈹鐸鉶銬銠鉺銪鋏鋣鐃銍鐺銅鋁銱銦鎧鍘銖銑鋌銩銛鏵銓鉿銚鉻銘錚銫鉸銥鏟銃鐋銨銀銣鑄鐒鋪鋙錸鋱鏈鏗銷鎖鋰鋥鋤鍋鋯鋨鏽銼鋝鋒鋅鋶鐦鐧銳銻鋃鋟鋦錒錆鍺錯錨錡錁錕錩錫錮鑼錘錐錦鍁錈錇錟錠鍵鋸錳錙鍥鍈鍇鏘鍶鍔鍤鍬鍾鍛鎪鍠鍰鎄鍍鎂鏤鎡鏌鎮鎛鎘鑷鐫鎳鎿鎦鎬鎊鎰鎔鏢鏜鏍鏰鏞鏡鏑鏃鏇鏐鐔钁鐐鏷鑥鐓鑭鐠鑹鏹鐙鑊鐳鐶鐲鐮鐿鑔鑣鑞鑲長門閂閃閆閈閉問闖閏闈閎間閔閌悶閘鬧閨聞闥閩閭闓閥閣閡閫鬮閱閬闍閾閹閶鬩閿閽閻閼闡闌闃闠闊闋闔闐闒闕闞闤隊陽陰陣階際陸隴陳陘陝隉隕險隨隱隸雋難雛讎靂霧霽黴靄靚靜靨韃鞽韉韝韋韌韍韓韙韞韜韻頁頂頃頇項順須頊頑顧頓頎頒頌頏預顱領頗頸頡頰頲頜潁熲頦頤頻頮頹頷頴穎顆題顒顎顓顏額顳顢顛顙顥纇顫顬顰顴風颺颭颮颯颶颸颼颻飀飄飆飆飛饗饜飣饑飥餳飩餼飪飫飭飯飲餞飾飽飼飿飴餌饒餉餄餎餃餏餅餑餖餓餘餒餕餜餛餡館餷饋餶餿饞饁饃餺餾饈饉饅饊饌饢馬馭馱馴馳驅馹駁驢駔駛駟駙駒騶駐駝駑駕驛駘驍罵駰驕驊駱駭駢驫驪騁驗騂駸駿騏騎騍騅騌驌驂騙騭騤騷騖驁騮騫騸驃騾驄驏驟驥驦驤髏髖髕鬢魘魎魚魛魢魷魨魯魴魺鮁鮃鯰鱸鮋鮓鮒鮊鮑鱟鮍鮐鮭鮚鮳鮪鮞鮦鰂鮜鱠鱭鮫鮮鮺鯗鱘鯁鱺鰱鰹鯉鰣鰷鯀鯊鯇鮶鯽鯒鯖鯪鯕鯫鯡鯤鯧鯝鯢鯰鯛鯨鯵鯴鯔鱝鰈鰏鱨鯷鰮鰃鰓鱷鰍鰒鰉鰁鱂鯿鰠鼇鰭鰨鰥鰩鰟鰜鰳鰾鱈鱉鰻鰵鱅鰼鱖鱔鱗鱒鱯鱤鱧鱣鳥鳩雞鳶鳴鳲鷗鴉鶬鴇鴆鴣鶇鸕鴨鴞鴦鴒鴟鴝鴛鴬鴕鷥鷙鴯鴰鵂鴴鵃鴿鸞鴻鵐鵓鸝鵑鵠鵝鵒鷳鵜鵡鵲鶓鵪鶤鵯鵬鵮鶉鶊鵷鷫鶘鶡鶚鶻鶿鶥鶩鷊鷂鶲鶹鶺鷁鶼鶴鷖鸚鷓鷚鷯鷦鷲鷸鷺鸇鷹鸌鸏鸛鸘鹺麥麩黃黌黶黷黲黽黿鼂鼉鞀鼴齇齊齏齒齔齕齗齟齡齙齠齜齦齬齪齲齷龍龔龕龜誌製谘係範嘗準閒拚";
// ../app/modules/worker/utilService/shared/simplify-chinese-main/index.js
var stMap = /* @__PURE__ */ new Map();
var tsMap = /* @__PURE__ */ new Map();
simplified.split("").forEach((char, index) => {
	stMap.set(char, traditional[index]);
	tsMap.set(traditional[index], char);
});
function simplify(source) {
	let result = [];
	for (const char of source) result.push(tsMap.get(char) || char);
	return result.join("");
}
function tranditionalize(source) {
	let result = [];
	for (const char of source) result.push(stMap.get(char) || char);
	return result.join("");
}
// ../app/modules/worker/utilService/common.ts
var common_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	langS2T: () => langS2T,
	langT2S: () => langT2S
});
var langS2T = (rawText) => {
	return tranditionalize(rawText);
};
var langT2S = (rawText) => {
	return simplify(rawText);
};
// ../../../node_modules/.pnpm/readdirp@5.1.1/node_modules/readdirp/index.js
var EntryTypes = {
	FILE_TYPE: "files",
	DIR_TYPE: "directories",
	FILE_DIR_TYPE: "files_directories",
	EVERYTHING_TYPE: "all"
};
var defaultOptions = {
	root: ".",
	fileFilter: (_entryInfo) => true,
	directoryFilter: (_entryInfo) => true,
	type: EntryTypes.FILE_TYPE,
	lstat: false,
	depth: 0x80000000,
	alwaysStat: false,
	highWaterMark: 256
};
Object.freeze(defaultOptions);
var RECURSIVE_ERROR_CODE = "READDIRP_RECURSIVE_ERROR";
var NORMAL_FLOW_ERRORS = /* @__PURE__ */ new Set([
	"ENOENT",
	"EPERM",
	"EACCES",
	"ELOOP",
	RECURSIVE_ERROR_CODE
]);
var ALL_TYPES = [
	EntryTypes.DIR_TYPE,
	EntryTypes.EVERYTHING_TYPE,
	EntryTypes.FILE_DIR_TYPE,
	EntryTypes.FILE_TYPE
];
var DIR_TYPES = /* @__PURE__ */ new Set([
	EntryTypes.DIR_TYPE,
	EntryTypes.EVERYTHING_TYPE,
	EntryTypes.FILE_DIR_TYPE
]);
var FILE_TYPES = /* @__PURE__ */ new Set([
	EntryTypes.EVERYTHING_TYPE,
	EntryTypes.FILE_DIR_TYPE,
	EntryTypes.FILE_TYPE
]);
var isNormalFlowError = (error) => NORMAL_FLOW_ERRORS.has(error.code);
var wantBigintFsStats = process.platform === "win32";
var emptyFn = (_entryInfo) => true;
var normalizeFilter = (filter) => {
	if (filter === void 0) return emptyFn;
	if (typeof filter === "function") return filter;
	if (typeof filter === "string") {
		const fl = filter.trim();
		return (entry) => entry.basename === fl;
	}
	if (Array.isArray(filter)) {
		const trItems = filter.map((item) => item.trim());
		return (entry) => trItems.some((f) => entry.basename === f);
	}
	return emptyFn;
};
var ReaddirpStream = class extends node_stream.Readable {
	/**
	* Directories discovered but not yet emitted from. Listings are read
	* lazily (on pop, plus one prefetch) instead of eagerly on discovery:
	* keeping whole listings for every queued dir balloons RAM on wide trees.
	*/
	parents;
	reading;
	parent;
	_stat;
	_maxDepth;
	_wantsDir;
	_wantsFile;
	_wantsEverything;
	_root;
	_isDirent;
	_statsProp;
	_rdOptions;
	_fileFilter;
	_directoryFilter;
	_relStart;
	constructor(options = {}) {
		super({
			objectMode: true,
			autoDestroy: true,
			highWaterMark: options.highWaterMark ?? defaultOptions.highWaterMark
		});
		const opts = {
			...defaultOptions,
			...options
		};
		const root = opts.root ?? defaultOptions.root;
		const type = opts.type ?? defaultOptions.type;
		this._fileFilter = normalizeFilter(opts.fileFilter);
		this._directoryFilter = normalizeFilter(opts.directoryFilter);
		const statMethod = opts.lstat ? node_fs_promises.lstat : node_fs_promises.stat;
		if (wantBigintFsStats) this._stat = (path) => statMethod(path, { bigint: true });
		else this._stat = statMethod;
		this._maxDepth = opts.depth != null && Number.isSafeInteger(opts.depth) ? opts.depth : defaultOptions.depth;
		this._wantsDir = DIR_TYPES.has(type);
		this._wantsFile = FILE_TYPES.has(type);
		this._wantsEverything = type === EntryTypes.EVERYTHING_TYPE;
		this._root = (0, node_path$1.resolve)(root);
		this._relStart = this._root.endsWith(node_path$1.sep) ? this._root.length : this._root.length + 1;
		this._isDirent = !opts.alwaysStat;
		this._statsProp = this._isDirent ? "dirent" : "stats";
		this._rdOptions = {
			encoding: "utf8",
			withFileTypes: this._isDirent
		};
		const rootDir = {
			path: this._root,
			depth: 1
		};
		rootDir.pending = this._exploreDir(this._root, 1);
		this.parents = [rootDir];
		this.reading = false;
		this.parent = void 0;
	}
	async _read(batch) {
		if (this.reading) return;
		this.reading = true;
		try {
			while (!this.destroyed && batch > 0) {
				const par = this.parent;
				const fil = par && par.files;
				if (fil && fil.length > 0) {
					const { path, depth } = par;
					const slice = fil.splice(0, batch).map((dirent) => this._formatEntry(dirent, path));
					const awaited = this._isDirent ? slice : await Promise.all(slice);
					for (const entry of awaited) {
						if (!entry) continue;
						if (this.destroyed) return;
						let entryType = this._getEntryType(entry);
						if (typeof entryType !== "string") entryType = await entryType;
						if (entryType === "directory" && this._directoryFilter(entry)) {
							if (depth <= this._maxDepth) this.parents.push({
								path: entry.fullPath,
								depth: depth + 1
							});
							if (this._wantsDir) {
								this.push(entry);
								batch--;
							}
						} else if ((entryType === "file" || this._includeAsFile(entry)) && this._fileFilter(entry)) {
							if (this._wantsFile) {
								this.push(entry);
								batch--;
							}
						}
					}
				} else {
					const parent = this.parents.pop();
					if (!parent) {
						this.push(null);
						break;
					}
					const dir = parent.pending ?? this._exploreDir(parent.path, parent.depth);
					const next = this.parents[this.parents.length - 1];
					if (next && !next.pending) next.pending = this._exploreDir(next.path, next.depth);
					this.parent = await dir;
					if (this.destroyed) return;
				}
			}
		} catch (error) {
			this.destroy(error);
		} finally {
			this.reading = false;
		}
	}
	async _exploreDir(path, depth) {
		let files;
		try {
			files = await (0, node_fs_promises.readdir)(path, this._rdOptions);
		} catch (error) {
			this._onError(error);
		}
		return {
			files,
			depth,
			path
		};
	}
	_formatEntry(dirent, path) {
		const basename = this._isDirent ? dirent.name : dirent;
		const fullPath = (0, node_path$1.join)(path, basename);
		const entry = {
			path: fullPath.slice(this._relStart),
			fullPath,
			basename
		};
		if (this._isDirent) {
			entry.dirent = dirent;
			return entry;
		}
		return this._stat(fullPath).then((stats) => {
			entry.stats = stats;
			return entry;
		}, (err) => {
			this._onError(err);
		});
	}
	_onError(err) {
		if (isNormalFlowError(err) && !this.destroyed) this.emit("warn", err);
		else this.destroy(err);
	}
	_getEntryType(entry) {
		if (!entry || !(this._statsProp in entry)) return "";
		const stats = entry[this._statsProp];
		if (stats.isFile()) return "file";
		if (stats.isDirectory()) return "directory";
		if (stats.isSymbolicLink()) return this._getSymlinkEntryType(entry);
		return "";
	}
	async _getSymlinkEntryType(entry) {
		const full = entry.fullPath;
		try {
			const entryRealPath = await (0, node_fs_promises.realpath)(full);
			const entryRealPathStats = await (0, node_fs_promises.lstat)(entryRealPath);
			if (entryRealPathStats.isFile()) return "file";
			if (entryRealPathStats.isDirectory()) {
				const len = entryRealPath.length;
				if (full.startsWith(entryRealPath) && full[len] === node_path$1.sep) {
					const recursiveError = /* @__PURE__ */ new Error(`Circular symlink detected: "${full}" points to "${entryRealPath}"`);
					recursiveError.code = RECURSIVE_ERROR_CODE;
					this._onError(recursiveError);
					return "";
				}
				return "directory";
			}
		} catch (error) {
			this._onError(error);
		}
		return "";
	}
	_includeAsFile(entry) {
		const stats = entry && entry[this._statsProp];
		return stats && this._wantsEverything && !stats.isDirectory();
	}
};
/**
* Streaming version: Reads all files and directories in given root recursively.
* Consumes ~constant small amount of RAM.
* @param root Root directory
* @param options Options to specify root (start directory), filters and recursion depth
*/
function readdirp(root, options = {}) {
	let type = options.entryType || options.type;
	if (type === "both") type = EntryTypes.FILE_DIR_TYPE;
	if (!root) throw new Error("readdirp: root argument is required. Usage: readdirp(root, options)");
	else if (typeof root !== "string") throw new TypeError("readdirp: root argument must be a string. Usage: readdirp(root, options)");
	else if (type && !ALL_TYPES.includes(type)) throw new Error(`readdirp: Invalid type passed. Use one of ${ALL_TYPES.join(", ")}`);
	const opts = {
		...options,
		root
	};
	if (type) opts.type = type;
	return new ReaddirpStream(opts);
}
// ../../../node_modules/.pnpm/chokidar@6.0.0/node_modules/chokidar/runtime.js
var platform = process.platform;
var isWindows = platform === "win32";
var isMacos = platform === "darwin";
var isLinux = platform === "linux";
var isIBMi = (0, node_os.type)() === "OS400";
function errorCode(error) {
	return error === null || error === void 0 ? void 0 : error.code;
}
function classifyError(error) {
	const code = errorCode(error);
	if (code === "ENOENT" || code === "ENOTDIR") return "missing";
	if (code === "EPERM" || code === "EACCES") return "permission";
	if (code === "ERR_FEATURE_UNAVAILABLE_ON_PLATFORM") return "recursive-unsupported";
	return "other";
}
function isMissingError(error) {
	return classifyError(error) === "missing";
}
function isPermissionError(error) {
	return classifyError(error) === "permission";
}
function isRecursiveWatchUnsupported(error) {
	return classifyError(error) === "recursive-unsupported";
}
var systemScheduler = Object.freeze({
	now: () => Date.now(),
	setTimeout: (callback, delay) => setTimeout(callback, delay),
	clearTimeout: (timer) => {
		if (timer) clearTimeout(timer);
	}
});
var EVENTS = {
	ALL: "all",
	READY: "ready",
	ADD: "add",
	CHANGE: "change",
	ADD_DIR: "addDir",
	UNLINK: "unlink",
	UNLINK_DIR: "unlinkDir",
	RAW: "raw",
	ERROR: "error"
};
var BACK_SLASH_RE = /\\/g;
var DOUBLE_SLASH_RE = /\/\//g;
function normalizePath(path) {
	if (typeof path !== "string") throw new TypeError("string expected");
	const unix = path.replace(BACK_SLASH_RE, "/");
	const unc = unix.startsWith("//");
	let normalized = node_path$1.normalize(unix).replace(BACK_SLASH_RE, "/").replace(DOUBLE_SLASH_RE, "/");
	if (unc && !normalized.startsWith("//")) normalized = `/${normalized}`;
	return normalized;
}
/**
* Plain-number size, mtime, and inode. readdirp returns BigIntStats on Windows,
* which never compare equal to the number Stats of `lstat`.
*/
function statIdentity(stats) {
	if (typeof stats.mtimeMs !== "bigint") return stats;
	const big = stats;
	const sec = big.mtimeNs / 1000000000n;
	const nsec = big.mtimeNs % 1000000000n;
	const mtimeMs = Number(sec) * 1e3 + Number(nsec) / 1e6;
	return {
		size: Number(big.size),
		mtimeMs,
		ino: Number(big.ino)
	};
}
function logicalPathKey(path) {
	const resolved = node_path$1.resolve(path);
	return isWindows || !resolved.includes("\\") ? resolved.replace(BACK_SLASH_RE, "/") : normalizePath(resolved);
}
function isInsideRelativePath(relative) {
	return relative !== ".." && !relative.startsWith(`..${node_path$1.sep}`) && !node_path$1.isAbsolute(relative);
}
function isSameOrInside(root, candidate) {
	const relative = node_path$1.relative(root, candidate);
	return relative === "" || isInsideRelativePath(relative);
}
function isStrictlyInside(root, candidate) {
	const relative = node_path$1.relative(root, candidate);
	return relative !== "" && isInsideRelativePath(relative);
}
function isMatcherObject(matcher) {
	return typeof matcher === "object" && matcher !== null && !(matcher instanceof RegExp);
}
function cloneOwnedMatcher(matcher) {
	if (matcher instanceof RegExp) return new RegExp(matcher.source, matcher.flags);
	if (isMatcherObject(matcher)) return Object.freeze({ ...matcher });
	return matcher;
}
function compileMatcher(matcher) {
	if (typeof matcher === "function") return matcher;
	if (typeof matcher === "string") return (candidate) => matcher === candidate;
	if (matcher instanceof RegExp) return (candidate) => {
		matcher.lastIndex = 0;
		return matcher.test(candidate);
	};
	if (isMatcherObject(matcher)) return (candidate) => matcher.path === candidate || Boolean(matcher.recursive && isStrictlyInside(matcher.path, candidate));
	return () => false;
}
function compileMatchers(matchers) {
	const patterns = matchers.map(compileMatcher);
	return (candidate, stats) => {
		if (patterns.length === 0) return false;
		const normalized = normalizePath(candidate);
		return patterns.some((pattern) => pattern(normalized, stats));
	};
}
function normalizeMatcher(matcher, cwd = process.cwd()) {
	if (typeof matcher === "string") return normalizePath(node_path$1.isAbsolute(matcher) ? matcher : node_path$1.join(cwd, matcher));
	if (isMatcherObject(matcher)) return {
		path: normalizePath(node_path$1.isAbsolute(matcher.path) ? matcher.path : node_path$1.join(cwd, matcher.path)),
		recursive: matcher.recursive
	};
	return matcher;
}
var REPLACER_RE = /^\.[/\\]/;
/** Temporary traversal scope; replaced by the observation engine's root scope. */
var WatchHelper = class WatchHelper {
	watchPath;
	followSymlinks;
	recursiveRoot;
	recursiveDisabled;
	observationTrigger;
	realpathAncestry;
	pathGeneration;
	context;
	constructor(path, follow, context) {
		this.context = context;
		this.watchPath = path.replace(REPLACER_RE, "");
		this.followSymlinks = follow;
		this.realpathAncestry = /* @__PURE__ */ new Set();
		this.pathGeneration = context.capturePathGeneration();
	}
	fork(path) {
		const helper = new WatchHelper(path, this.followSymlinks, this.context);
		helper.recursiveRoot = this.recursiveRoot;
		helper.recursiveDisabled = this.recursiveDisabled;
		helper.observationTrigger = this.observationTrigger;
		helper.realpathAncestry = new Set(this.realpathAncestry);
		helper.pathGeneration = this.pathGeneration;
		return helper;
	}
	withObservation(trigger) {
		const helper = Object.create(this);
		helper.observationTrigger = trigger;
		return helper;
	}
	filterPath(entry) {
		var _entry$stats;
		return ((_entry$stats = entry.stats) === null || _entry$stats === void 0 ? void 0 : _entry$stats.isSymbolicLink()) ? this.filterDir(entry) : this.context.isntIgnored(node_path$1.join(this.watchPath, entry.path), entry.stats);
	}
	filterDir(entry) {
		return this.context.isntIgnored(node_path$1.join(this.watchPath, entry.path), entry.stats);
	}
};
// ../../../node_modules/.pnpm/chokidar@6.0.0/node_modules/chokidar/backend.js
var nextGeneration = 0;
function allocateSharedResourceGeneration() {
	return ++nextGeneration;
}
function attachSharedSubscriber(resource, subscriber) {
	if (resource.closed) return false;
	resource.subscribers.add(subscriber);
	return true;
}
function detachSharedSubscriber(resource, subscriber) {
	if (resource.closed || !resource.subscribers.delete(subscriber)) return;
	return resource.subscribers.size > 0 ? "remaining" : "last";
}
/** Invalidates exactly this resource generation and returns its subscribers. */
function invalidateSharedResource(resource) {
	if (resource.closed) return;
	resource.closed = true;
	const subscribers = [...resource.subscribers];
	resource.subscribers.clear();
	return subscribers;
}
function reconfigureWatcherPersistence(resource) {
	if ([...resource.subscribers].some((subscriber) => subscriber.persistent)) resource.watcher.ref();
	else resource.watcher.unref();
}
function invalidateWatcherResource(resource, registry) {
	const subscribers = invalidateSharedResource(resource);
	if (!subscribers) return;
	if (registry.get(resource.resource) === resource) registry.delete(resource.resource);
	resource.watcher.close();
	return subscribers;
}
function attachWatcherSubscriber(resource, subscriber) {
	attachSharedSubscriber(resource, subscriber);
	reconfigureWatcherPersistence(resource);
}
function createWatcherSubscription(resource, subscriber, registry) {
	let closed = false;
	return {
		resource: resource.resource,
		close: () => {
			if (closed) return;
			closed = true;
			const remaining = detachSharedSubscriber(resource, subscriber);
			if (remaining === "remaining") reconfigureWatcherPersistence(resource);
			else if (remaining === "last" && registry.get(resource.resource) === resource) invalidateWatcherResource(resource, registry);
		}
	};
}
function selectBackend(options) {
	const preferRecursive = options.backend === "native-recursive" || options.backend === "auto" && (isMacos || isWindows);
	const kind = options.backend === "polling" ? "polling" : preferRecursive && options.depth === void 0 ? "native-recursive-preferred" : "native-per-directory";
	return Object.freeze({
		kind,
		polling: kind === "polling",
		recursive: kind === "native-recursive-preferred",
		perDirectory: kind === "native-per-directory"
	});
}
var EV$1 = EVENTS;
var POLL_DIRECTORY_RECHECK_DELAY = 1e3;
/** Native resources use one process-global monotonic time domain. */
function backendNow() {
	return performance.now();
}
function toNativeWatchPath(path) {
	const nativePath = node_path$1.normalize(path);
	if (!isWindows) return nativePath;
	try {
		return node_fs.realpathSync.native(nativePath);
	} catch {
		return nativePath;
	}
}
function projectNativeRelativePath(nativeRoot, relativePath) {
	if (!isWindows || relativePath === null || !node_path$1.isAbsolute(relativePath)) return relativePath;
	const root = node_path$1.normalize(node_path$1.toNamespacedPath(nativeRoot));
	const candidate = node_path$1.normalize(node_path$1.toNamespacedPath(relativePath));
	const projected = node_path$1.relative(root, candidate);
	if (!isSameOrInside(root, candidate)) return relativePath;
	return projected || null;
}
var FsWatchInstances = /* @__PURE__ */ new Map();
function systemNativeWatchFactory(path, options, listener) {
	return (0, node_fs.watch)(path, options, listener);
}
var nativeWatchFactory = systemNativeWatchFactory;
var RecursiveWatchInstances = /* @__PURE__ */ new Map();
var recursiveWatchUnsupported = false;
function systemRecursiveWatchFactory(path, options, listener) {
	return (0, node_fs.watch)(path, options, listener);
}
var recursiveWatchFactory = systemRecursiveWatchFactory;
function failRecursiveResource(resource, error) {
	const subscribers = invalidateWatcherResource(resource, RecursiveWatchInstances);
	if (!subscribers) return;
	subscribers.forEach((subscriber) => subscriber.failure(error));
}
function subscribeRecursiveNative(path, persistent, handlers, signal) {
	if (recursiveWatchUnsupported) return { kind: "unsupported" };
	const resourceKey = node_path$1.resolve(path);
	const subscriber = {
		...handlers,
		watchedPath: path,
		persistent
	};
	let resource = RecursiveWatchInstances.get(resourceKey);
	if (!resource) {
		let watcher;
		let created;
		const nativePath = toNativeWatchPath(path);
		try {
			watcher = recursiveWatchFactory(nativePath, {
				persistent,
				recursive: true
			}, (rawEvent, relativePath) => {
				const active = created;
				if (!active || active.closed) return;
				if (RecursiveWatchInstances.get(resourceKey) !== active) return;
				const trigger = {
					kind: "native",
					resource: resourceKey,
					rawEvent,
					relativePath: projectNativeRelativePath(nativePath, relativePath),
					sequence: ++active.sequence,
					observedAt: backendNow()
				};
				active.subscribers.forEach((current) => {
					current.rawEmitter(rawEvent, relativePath, { watchedPath: current.watchedPath });
					current.publish(trigger);
				});
			});
		} catch (error) {
			if (isRecursiveWatchUnsupported(error)) {
				recursiveWatchUnsupported = true;
				return { kind: "unsupported" };
			}
			return {
				kind: "failed",
				error
			};
		}
		created = resource = {
			resource: resourceKey,
			generation: allocateSharedResourceGeneration(),
			subscribers: /* @__PURE__ */ new Set(),
			closed: false,
			watcher,
			sequence: 0
		};
		RecursiveWatchInstances.set(resourceKey, resource);
		watcher.on(EV$1.ERROR, (error) => failRecursiveResource(resource, error));
	}
	attachWatcherSubscriber(resource, subscriber);
	const subscription = createWatcherSubscription(resource, subscriber, RecursiveWatchInstances);
	if (signal.aborted) subscription.close();
	return {
		kind: "subscribed",
		subscription
	};
}
/**
* Instantiates the fs_watch interface
* @param path to be watched
* @param options to be passed to fs_watch
* @param listener main event handler
* @param errHandler emits info about errors
* @param emitRaw emits raw event data
* @returns {NativeFsWatcher}
*/
function createFsWatchInstance(path, options, listener, errHandler) {
	try {
		return nativeWatchFactory(path, { persistent: options.persistent }, listener);
	} catch (error) {
		errHandler(error);
		return;
	}
}
/**
* Publish one invalidation to subscribers of an exact native resource.
*/
function publishNativeTrigger(cont, rawEvent, relativePath, emitRaw, rawRelativePath = relativePath) {
	if (cont.closed || FsWatchInstances.get(cont.resource) !== cont) return;
	const trigger = {
		kind: "native",
		resource: cont.resource,
		rawEvent,
		relativePath,
		sequence: ++cont.sequence,
		observedAt: backendNow()
	};
	cont.subscribers.forEach((subscriber) => {
		if (emitRaw) subscriber.rawEmitter(rawEvent, rawRelativePath, { watchedPath: subscriber.watchedPath });
		subscriber.publish(trigger);
	});
}
function broadcastNativeError(cont, error) {
	if (cont.closed || FsWatchInstances.get(cont.resource) !== cont) return;
	cont.subscribers.forEach((subscriber) => subscriber.errHandler(error));
}
function closeFailedNativeResource(cont, error) {
	const subscribers = invalidateWatcherResource(cont, FsWatchInstances);
	subscribers === null || subscribers === void 0 || subscribers.forEach((subscriber) => {
		var _subscriber$failure;
		return (_subscriber$failure = subscriber.failure) === null || _subscriber$failure === void 0 ? void 0 : _subscriber$failure.call(subscriber, error);
	});
}
async function handleNativeError(path, cont, error) {
	if (isWindows && error.code === "EPERM") try {
		await (await (0, node_fs_promises.open)(path, "r")).close();
		broadcastNativeError(cont, error);
	} catch {
		publishNativeTrigger(cont, "rename", null, false);
	}
	else broadcastNativeError(cont, error);
	closeFailedNativeResource(cont, error);
}
/**
* inotify reports a watched directory's own deletion (IN_DELETE_SELF, IN_IGNORED)
* as `rename` of its basename, after which the handle is dead. When the directory
* was recreated before this callback ran, nothing else reveals that: ext4 even
* reuses the inode number. Retire the handle so subscribers re-subscribe the new
* directory and reconcile it. A same-named child that still exists is no sign.
*/
async function retireIfSelfRemoved(cont, nativePath) {
	try {
		await (0, node_fs_promises.lstat)(node_path$1.join(nativePath, node_path$1.basename(nativePath)));
		return;
	} catch (error) {
		if (!isMissingError(error)) return;
	}
	try {
		if (!(await (0, node_fs_promises.stat)(nativePath)).isDirectory()) return;
	} catch {
		return;
	}
	if (cont.closed || FsWatchInstances.get(cont.resource) !== cont) return;
	closeFailedNativeResource(cont, /* @__PURE__ */ new Error(`Watched directory was replaced: ${nativePath}`));
}
function createNativeContainer(path, nativePath, resourceKey, options, subscriber) {
	let cont;
	const watcher = createFsWatchInstance(nativePath, options, (rawEvent, relativePath) => {
		const projectedPath = projectNativeRelativePath(nativePath, relativePath);
		publishNativeTrigger(cont, rawEvent, projectedPath, true, relativePath);
		if (isLinux && rawEvent === "rename" && relativePath === node_path$1.basename(nativePath)) retireIfSelfRemoved(cont, nativePath);
	}, subscriber.errHandler);
	if (!watcher) return;
	cont = {
		resource: resourceKey,
		generation: allocateSharedResourceGeneration(),
		subscribers: /* @__PURE__ */ new Set([subscriber]),
		closed: false,
		watcher,
		sequence: 0
	};
	FsWatchInstances.set(resourceKey, cont);
	watcher.on(EV$1.ERROR, (error) => {
		handleNativeError(path, cont, error);
	});
	return cont;
}
/**
* Instantiates the fs_watch interface or binds listeners
* to an existing one covering the same file system entry
* @param path
* @param fullPath absolute path
* @param options to be passed to fs_watch
* @param handlers container for event listener functions
*/
function setFsWatchListener(path, fullPath, options, handlers, signal) {
	const resourceKey = fullPath;
	const subscriber = {
		...handlers,
		watchedPath: path,
		persistent: options.persistent ?? true
	};
	let cont = FsWatchInstances.get(resourceKey);
	if (cont) attachWatcherSubscriber(cont, subscriber);
	else {
		cont = createNativeContainer(path, toNativeWatchPath(path), resourceKey, options, subscriber);
		if (!cont) return;
	}
	const subscription = createWatcherSubscription(cont, subscriber, FsWatchInstances);
	if (signal.aborted) {
		subscription.close();
		return;
	}
	return subscription;
}
var MISSING_POLL_OBSERVATION = Object.freeze({ missing: true });
var PollingInstances = /* @__PURE__ */ new Map();
function isMissingObservation(observation) {
	return "missing" in observation;
}
function observationsDiffer(previous, current) {
	const previousMissing = isMissingObservation(previous);
	const currentMissing = isMissingObservation(current);
	if (previousMissing || currentMissing) return previousMissing !== currentMissing;
	const reliableInodeChanged = !isWindows && previous.ino !== 0 && current.ino !== 0 && previous.ino !== current.ino;
	return previous.size !== current.size || previous.mtimeMs !== current.mtimeMs || reliableInodeChanged;
}
function setTimerPersistence(resource) {
	if (!resource.timer) return;
	if (resource.persistent) resource.timer.ref();
	else resource.timer.unref();
}
function schedulePoll(resource, delay = resource.interval) {
	if (resource.closed || resource.subscribers.size === 0) return;
	resource.timer = resource.scheduler.setTimeout(() => {
		resource.timer = void 0;
		const currentPoll = pollResource(resource);
		resource.currentPoll = currentPoll;
		currentPoll.then(() => {
			if (resource.currentPoll === currentPoll) resource.currentPoll = void 0;
		}, () => {
			if (resource.currentPoll === currentPoll) resource.currentPoll = void 0;
		});
	}, delay);
	setTimerPersistence(resource);
}
async function pollResource(resource) {
	if (resource.closed || resource.running || resource.subscribers.size === 0) return;
	resource.running = true;
	const startedAt = resource.scheduler.now();
	let current;
	try {
		current = await (0, node_fs_promises.stat)(resource.resource);
	} catch (error) {
		if (isMissingError(error)) current = MISSING_POLL_OBSERVATION;
		else resource.subscribers.forEach((subscriber) => subscriber.errHandler(error));
	}
	if (!resource.closed && current) {
		const previous = resource.previous;
		resource.previous = current;
		const now = resource.scheduler.now();
		const changed = previous && observationsDiffer(previous, current);
		const directoryReplayDue = resource.directoryReplayAt !== void 0 && now >= resource.directoryReplayAt;
		if (!isMissingObservation(current) && current.isDirectory()) {
			if (changed) resource.directoryReplayAt = now + POLL_DIRECTORY_RECHECK_DELAY;
			else if (directoryReplayDue) resource.directoryReplayAt = void 0;
		} else resource.directoryReplayAt = void 0;
		if (previous && (changed || directoryReplayDue)) {
			const trigger = {
				kind: "poll",
				resource: resource.resource,
				current,
				previous,
				sequence: ++resource.sequence,
				observedAt: resource.scheduler.now()
			};
			resource.subscribers.forEach((subscriber) => {
				subscriber.rawEmitter(EV$1.CHANGE, resource.resource, {
					current,
					previous
				});
				subscriber.publish(trigger);
			});
		}
	}
	resource.running = false;
	if (!resource.closed && resource.subscribers.size > 0) {
		const elapsed = resource.scheduler.now() - startedAt;
		schedulePoll(resource, Math.max(0, resource.interval - elapsed));
	}
}
function reconfigurePollResource(resource) {
	if (resource.closed || resource.subscribers.size === 0) return;
	const interval = Math.min(...[...resource.subscribers].map((subscriber) => subscriber.interval));
	const persistent = [...resource.subscribers].some((subscriber) => subscriber.persistent);
	const intervalChanged = resource.interval !== interval;
	resource.interval = interval;
	resource.persistent = persistent;
	if (resource.timer && intervalChanged) {
		resource.scheduler.clearTimeout(resource.timer);
		resource.timer = void 0;
		schedulePoll(resource);
	} else if (resource.timer) setTimerPersistence(resource);
	else if (!resource.running) schedulePoll(resource);
}
/**
* Adds a subscriber to a Chokidar-owned polling resource.
*/
function setPollingListener(path, fullPath, options, scheduler, handlers, initialStats, signal) {
	const resourceKey = fullPath;
	const subscriber = {
		watchedPath: path,
		...options,
		...handlers
	};
	let resources = PollingInstances.get(resourceKey);
	if (!resources) {
		resources = /* @__PURE__ */ new Map();
		PollingInstances.set(resourceKey, resources);
	}
	let resource = resources.get(scheduler);
	if (!resource) {
		resource = {
			resource: resourceKey,
			generation: allocateSharedResourceGeneration(),
			scheduler,
			subscribers: /* @__PURE__ */ new Set(),
			interval: options.interval,
			persistent: options.persistent,
			previous: initialStats,
			running: false,
			closed: false,
			sequence: 0
		};
		resources.set(scheduler, resource);
	} else if (!resource.previous && initialStats) resource.previous = initialStats;
	resource.subscribers.add(subscriber);
	reconfigurePollResource(resource);
	let closed = false;
	let closePromise;
	const subscription = {
		resource: resourceKey,
		close: () => {
			if (closePromise) return closePromise;
			closePromise = (async () => {
				if (closed) return;
				closed = true;
				resource.subscribers.delete(subscriber);
				if (resource.subscribers.size > 0) {
					reconfigurePollResource(resource);
					return;
				}
				if (resource.closed) return;
				resource.closed = true;
				if (resource.timer) resource.scheduler.clearTimeout(resource.timer);
				resource.timer = void 0;
				const currentResources = PollingInstances.get(resourceKey);
				if ((currentResources === null || currentResources === void 0 ? void 0 : currentResources.get(scheduler)) === resource) {
					currentResources.delete(scheduler);
					if (currentResources.size === 0) PollingInstances.delete(resourceKey);
				}
				if (resource.currentPoll) await Promise.allSettled([resource.currentPoll]);
			})();
			return closePromise;
		}
	};
	if (signal.aborted) {
		subscription.close();
		return;
	}
	return subscription;
}
// ../../../node_modules/.pnpm/chokidar@6.0.0/node_modules/chokidar/tree.js
/**
* Owns every asynchronous task and backend subscription created by one public
* watcher. It deliberately knows nothing about paths, events, or backends.
*/
var LifecycleScope = class {
	state = "OPEN";
	generation = 0;
	abortController = new AbortController();
	tasks = /* @__PURE__ */ new Set();
	closers = /* @__PURE__ */ new Map();
	onTaskSettled;
	onTaskError;
	constructor(onTaskSettled, onTaskError) {
		this.onTaskSettled = onTaskSettled;
		this.onTaskError = onTaskError;
	}
	isActive(generation) {
		return this.state === "OPEN" && this.generation === generation;
	}
	track(task) {
		const tracked = Promise.resolve(task).finally(() => {
			this.tasks.delete(tracked);
			this.onTaskSettled();
		});
		this.tasks.add(tracked);
		tracked.catch(this.onTaskError);
		return tracked;
	}
	addCloser(key, closer) {
		const existing = this.closers.get(key);
		if (existing) existing.push(closer);
		else this.closers.set(key, [closer]);
	}
	takeClosers(key) {
		const closers = this.closers.get(key) ?? [];
		this.closers.delete(key);
		return closers;
	}
	beginClose() {
		if (this.state !== "OPEN") return [];
		this.state = "CLOSING";
		this.generation += 1;
		this.abortController.abort();
		const closing = [];
		this.closers.forEach((closers) => {
			closers.forEach((closer) => {
				try {
					closing.push(Promise.resolve(closer()));
				} catch (error) {
					closing.push(Promise.reject(error));
				}
			});
		});
		this.closers.clear();
		return closing;
	}
	async drain() {
		while (this.tasks.size > 0) await Promise.allSettled([...this.tasks]);
	}
	finishClose() {
		this.state = "CLOSED";
	}
};
function IGNORE_RECONCILIATION_ERROR() {}
function resolveRecursiveCandidate(root, relativePath) {
	if (node_path$1.isAbsolute(relativePath)) return;
	const absoluteRoot = node_path$1.resolve(root);
	if (!isSameOrInside(absoluteRoot, node_path$1.resolve(absoluteRoot, relativePath))) return;
	return node_path$1.join(root, relativePath);
}
/** Serializes commits per root and coalesces redundant candidate invalidations. */
var ReconciliationQueue = class {
	queues = /* @__PURE__ */ new Map();
	pending = /* @__PURE__ */ new Map();
	lifecycle;
	constructor(lifecycle) {
		this.lifecycle = lifecycle;
	}
	enqueue(scope, work, coalescePath = scope) {
		const key = logicalPathKey(scope);
		const pendingKey = coalescePath === false ? void 0 : `${key}\0${logicalPathKey(coalescePath)}`;
		const existing = pendingKey ? this.pending.get(pendingKey) : void 0;
		if (existing) {
			existing.work = work;
			existing.replay = true;
			return existing.promise;
		}
		const generation = this.lifecycle.generation;
		const reconciliation = {
			promise: Promise.resolve(),
			work,
			replay: false
		};
		const task = (this.queues.get(key) ?? Promise.resolve()).catch(IGNORE_RECONCILIATION_ERROR).then(async () => {
			do {
				const currentWork = reconciliation.work;
				reconciliation.replay = false;
				if (!this.lifecycle.isActive(generation)) return;
				await currentWork();
			} while (reconciliation.replay);
		}).finally(() => {
			if (this.queues.get(key) === task) this.queues.delete(key);
			if (pendingKey && this.pending.get(pendingKey) === reconciliation) this.pending.delete(pendingKey);
		});
		this.queues.set(key, task);
		const tracked = this.lifecycle.track(task);
		reconciliation.promise = tracked;
		if (pendingKey) this.pending.set(pendingKey, reconciliation);
		return tracked;
	}
	forgetPending(predicate) {
		for (const key of this.pending.keys()) {
			const [scope, candidate] = key.split("\0", 2);
			if (predicate(scope, candidate)) this.pending.delete(key);
		}
	}
	clear() {
		this.queues.clear();
		this.pending.clear();
	}
};
var CURRENT = ".";
var PARENT = "..";
var RECURSIVE_CREATE_BURST_WINDOW = 25;
var RECURSIVE_WRITE_BURST_WINDOW = 10;
var INITIAL_OBSERVATION_FACT = Object.freeze({
	size: 0,
	mtimeMs: 0,
	ino: 0,
	kind: "other",
	initialRecursive: true
});
function statKind(stats) {
	return stats.isSymbolicLink() ? "symlink" : stats.isDirectory() ? "directory" : stats.isFile() ? "file" : "other";
}
function sameStatFact(fact, stats) {
	const current = statIdentity(stats);
	return (fact === null || fact === void 0 ? void 0 : fact.size) === current.size && fact.mtimeMs === current.mtimeMs && fact.ino === current.ino && fact.kind === statKind(stats);
}
function withinWindow(fact, trigger, window) {
	return (fact === null || fact === void 0 ? void 0 : fact.observedAt) !== void 0 && trigger.observedAt >= fact.observedAt && trigger.observedAt - fact.observedAt <= window;
}
/** A directory membership snapshot owned by one public watcher. */
var DirEntry = class {
	path;
	items = /* @__PURE__ */ new Set();
	constructor(dir) {
		this.path = dir;
	}
	add(item) {
		if (item !== CURRENT && item !== PARENT && item !== "") this.items.add(item);
	}
	/** Returns true when removing `item` left the directory empty. */
	remove(item) {
		return this.items.delete(item) && this.items.size === 0;
	}
	has(item) {
		return this.items.has(item);
	}
	getChildren() {
		return [...this.items];
	}
	dispose() {
		this.items.clear();
		this.path = "";
	}
};
/**
* Per-watcher filesystem truth. Backends never mutate this object directly;
* scanner and reconciliation stages commit observations through it.
*/
var TreeState = class {
	watched = /* @__PURE__ */ new Map();
	observed = /* @__PURE__ */ new Map();
	symlinkPaths = /* @__PURE__ */ new Map();
	recursiveRoots = /* @__PURE__ */ new Set();
	observesNative;
	constructor(observesNative) {
		this.observesNative = observesNative;
	}
	getDirectory(directory) {
		const dir = node_path$1.resolve(directory);
		const key = logicalPathKey(dir);
		let entry = this.watched.get(key);
		if (!entry) {
			entry = new DirEntry(dir);
			this.watched.set(key, entry);
		}
		return entry;
	}
	/** Looks up a directory entry without creating one. */
	peekDirectory(directory) {
		return this.watched.get(logicalPathKey(node_path$1.resolve(directory)));
	}
	recordObserved(path, stats, transition, trigger, initialRecursive = false, retainWithoutTrigger = false) {
		if (!this.observesNative()) return;
		if (!trigger && !initialRecursive && !retainWithoutTrigger) return;
		const { size, mtimeMs, ino } = statIdentity(stats);
		this.observed.set(logicalPathKey(path), {
			size,
			mtimeMs,
			ino,
			kind: statKind(stats),
			transition,
			rawEvent: trigger === null || trigger === void 0 ? void 0 : trigger.rawEvent,
			relativePath: trigger === null || trigger === void 0 ? void 0 : trigger.relativePath,
			observedAt: trigger === null || trigger === void 0 ? void 0 : trigger.observedAt,
			initialRecursive
		});
	}
	consumeInitialCreate(path, stats, trigger, ignoreInitial) {
		const previous = this.observed.get(logicalPathKey(path));
		if (!(previous === null || previous === void 0 ? void 0 : previous.initialRecursive) || trigger.rawEvent !== "rename") return;
		this.recordObserved(path, stats, "add", trigger);
		if (!ignoreInitial) return false;
		return stats.isDirectory() ? EVENTS.ADD_DIR : EVENTS.ADD;
	}
	markInitialCreate(path) {
		const key = logicalPathKey(path);
		const fact = this.observed.get(key);
		if (fact) fact.initialRecursive = true;
		else this.observed.set(key, { ...INITIAL_OBSERVATION_FACT });
	}
	clearInitialCreate(path) {
		const fact = this.observed.get(logicalPathKey(path));
		if (fact) fact.initialRecursive = false;
	}
	clearInitialCreates(root) {
		const rootKey = logicalPathKey(root);
		for (const [path, fact] of this.observed) if (isSameOrInside(rootKey, path) && fact.initialRecursive) fact.initialRecursive = false;
	}
	/** True when a tracked directory path now names a different directory inode. */
	replacedSinceObserved(path, stats) {
		const previous = this.observed.get(logicalPathKey(path));
		const { ino } = statIdentity(stats);
		return (previous === null || previous === void 0 ? void 0 : previous.kind) === "directory" && stats.isDirectory() && previous.ino !== 0 && ino !== 0 && previous.ino !== ino;
	}
	/** True when `stats` no longer matches a recorded fact of the same kind. */
	changedSinceObserved(path, stats) {
		const previous = this.observed.get(logicalPathKey(path));
		return previous !== void 0 && previous.kind === statKind(stats) && !sameStatFact(previous, stats);
	}
	isDuplicateObservation(path, stats, trigger) {
		const previous = this.observed.get(logicalPathKey(path));
		const sameFact = sameStatFact(previous, stats);
		const duplicateCreate = sameFact && (previous === null || previous === void 0 ? void 0 : previous.transition) === "add" && (previous === null || previous === void 0 ? void 0 : previous.relativePath) === trigger.relativePath && previous.rawEvent === "rename" && trigger.rawEvent === "change" && withinWindow(previous, trigger, RECURSIVE_CREATE_BURST_WINDOW);
		const duplicateUnchanged = sameFact && stats.isFile() && !(previous === null || previous === void 0 ? void 0 : previous.initialRecursive) && ((previous === null || previous === void 0 ? void 0 : previous.transition) === "add" || trigger.relativePath === null);
		const duplicateWrite = sameFact && (previous === null || previous === void 0 ? void 0 : previous.transition) === "change" && previous.relativePath === trigger.relativePath && withinWindow(previous, trigger, RECURSIVE_WRITE_BURST_WINDOW) && previous.rawEvent === trigger.rawEvent;
		const duplicate = duplicateUnchanged || duplicateCreate || duplicateWrite;
		const transition = duplicateWrite ? void 0 : duplicateUnchanged ? previous === null || previous === void 0 ? void 0 : previous.transition : "change";
		this.recordObserved(path, stats, transition, trigger);
		return duplicate;
	}
	dispose() {
		this.watched.forEach((entry) => entry.dispose());
		this.watched.clear();
		this.observed.clear();
		this.symlinkPaths.clear();
		this.recursiveRoots.clear();
	}
};
// ../../../node_modules/.pnpm/chokidar@6.0.0/node_modules/chokidar/policy.js
/**
* `writeFile` creates or truncates before it writes, and a callback can stat the
* file in between (always on Windows with Node 22/24). An `add` or leading
* `change` that sees an empty file is held until the data arrives, at most this
* long: one event, with the written stats.
*/
var EMPTY_FILE_HOLD = 10;
function isEmptyFile(stats) {
	return stats !== void 0 && stats.isFile() && statIdentity(stats).size === 0;
}
function sameChangeStats(left, right) {
	if (left === void 0 || right === void 0) return false;
	const a = statIdentity(left);
	const b = statIdentity(right);
	return a.size === b.size && a.mtimeMs === b.mtimeMs && a.ino === b.ino;
}
/** Converts truthful tree transitions into the public, timing-aware event API. */
var EventPolicy = class {
	pendingWrites = /* @__PURE__ */ new Map();
	pendingUnlinks = /* @__PURE__ */ new Map();
	pendingChanges = /* @__PURE__ */ new Map();
	heldAdds = /* @__PURE__ */ new Map();
	throttled = /* @__PURE__ */ new Map();
	context;
	constructor(context) {
		this.context = context;
	}
	presentPath(path) {
		if (isWindows) path = node_path$1.normalize(path);
		return this.context.options.cwd ? node_path$1.relative(this.context.options.cwd, path) : path;
	}
	dropHeldAdd(logicalKey) {
		const held = this.heldAdds.get(logicalKey);
		if (held) this.context.scheduler.clearTimeout(held.timer);
		this.heldAdds.delete(logicalKey);
	}
	dropPendingChange(logicalKey) {
		const pending = this.pendingChanges.get(logicalKey);
		if (pending === null || pending === void 0 ? void 0 : pending.held) this.context.scheduler.clearTimeout(pending.held.timer);
		this.pendingChanges.delete(logicalKey);
	}
	setTimeout(callback, delay) {
		const timer = this.context.scheduler.setTimeout(callback, delay);
		if (!this.context.options.persistent) timer.unref();
		return timer;
	}
	async emit(event, path, stats) {
		if (this.context.isClosed()) return;
		const { options, scheduler } = this.context;
		const sourcePath = path;
		const logicalKey = logicalPathKey(path);
		const generation = this.context.lifecycle.generation;
		const pathGeneration = this.context.capturePathGeneration();
		path = this.presentPath(path);
		const args = [path];
		if (stats != null) args.push(stats);
		const heldAdd = this.heldAdds.get(logicalKey);
		if (heldAdd) {
			if (event === EVENTS.CHANGE) {
				heldAdd.path = sourcePath;
				if (stats) heldAdd.stats = stats;
				if (!isEmptyFile(stats)) heldAdd.release();
				return;
			}
			heldAdd.release();
		}
		if (event === EVENTS.UNLINK || event === EVENTS.UNLINK_DIR) {
			var _this$throttled$get;
			this.dropPendingChange(logicalKey);
			(_this$throttled$get = this.throttled.get(EVENTS.CHANGE)) === null || _this$throttled$get === void 0 || (_this$throttled$get = _this$throttled$get.get(logicalKey)) === null || _this$throttled$get === void 0 || _this$throttled$get.clear(false);
		}
		const awf = options.awaitWriteFinish;
		const pendingWrite = awf ? this.pendingWrites.get(logicalKey) : void 0;
		if (pendingWrite) {
			pendingWrite.lastChange = scheduler.now();
			return;
		}
		if (options.atomic) {
			if (event === EVENTS.UNLINK) {
				const existing = this.pendingUnlinks.get(logicalKey);
				if (existing) scheduler.clearTimeout(existing.timer);
				const entry = [event, ...args];
				const timer = this.setTimeout(() => {
					const pending = this.pendingUnlinks.get(logicalKey);
					if (!pending || pending.timer !== timer) return;
					this.pendingUnlinks.delete(logicalKey);
					if (this.context.isClosed()) return;
					const [pendingEvent, ...pendingArgs] = pending.event;
					this.context.publish(pendingEvent, pendingArgs);
				}, typeof options.atomic === "number" ? options.atomic : 100);
				this.pendingUnlinks.set(logicalKey, {
					event: entry,
					timer
				});
				return;
			}
			const pendingUnlink = this.pendingUnlinks.get(logicalKey);
			if (event === EVENTS.ADD && pendingUnlink) {
				event = EVENTS.CHANGE;
				scheduler.clearTimeout(pendingUnlink.timer);
				this.pendingUnlinks.delete(logicalKey);
			}
		}
		if (awf && (event === EVENTS.ADD || event === EVENTS.CHANGE) && this.context.isReady()) {
			const awfEmit = (error, currentStats) => {
				if (this.context.isClosed()) return;
				if (error) {
					event = EVENTS.ERROR;
					args[0] = error;
					this.context.publish(event, args);
				} else if (currentStats) {
					if (args.length > 1) args[1] = currentStats;
					else args.push(currentStats);
					this.context.publish(event, args);
				}
			};
			this.awaitWriteFinish(path, awf.stabilityThreshold, event, awfEmit, logicalKey);
			return;
		}
		if (event === EVENTS.ADD && isEmptyFile(stats) && this.context.isReady()) {
			const held = {
				path: sourcePath,
				stats,
				release: () => {
					this.context.scheduler.clearTimeout(held.timer);
					if (this.heldAdds.get(logicalKey) !== held) return;
					this.heldAdds.delete(logicalKey);
					if (this.context.isClosed() || !this.context.lifecycle.isActive(generation) || !this.context.isPathGenerationActive(logicalKey, pathGeneration)) return;
					const heldArgs = [this.presentPath(held.path)];
					if (held.stats) heldArgs.push(held.stats);
					this.context.publish(EVENTS.ADD, heldArgs);
				}
			};
			held.timer = this.setTimeout(held.release, EMPTY_FILE_HOLD);
			this.heldAdds.set(logicalKey, held);
			return;
		}
		if (event === EVENTS.CHANGE) {
			if (!this.throttle(EVENTS.CHANGE, sourcePath, 50, (suppressedCount) => {
				const pending = this.pendingChanges.get(logicalKey);
				this.dropPendingChange(logicalKey);
				if (suppressedCount > 0 && (pending === null || pending === void 0 ? void 0 : pending.replay) && this.context.lifecycle.isActive(generation) && this.context.isPathGenerationActive(logicalKey, pathGeneration)) this.emit(EVENTS.CHANGE, pending.path, pending.stats);
			})) {
				const pending = this.pendingChanges.get(logicalKey);
				if (pending && !sameChangeStats(pending.stats, stats)) {
					pending.path = sourcePath;
					pending.stats = stats;
					pending.replay = true;
					if (pending.held && !isEmptyFile(stats)) pending.held.release();
				}
				return;
			}
			const pending = {
				path: sourcePath,
				stats,
				replay: false
			};
			this.pendingChanges.set(logicalKey, pending);
			if (isEmptyFile(stats)) {
				const release = () => {
					if (pending.held) this.context.scheduler.clearTimeout(pending.held.timer);
					pending.held = void 0;
					if (this.pendingChanges.get(logicalKey) !== pending || this.context.isClosed() || !this.context.lifecycle.isActive(generation) || !this.context.isPathGenerationActive(logicalKey, pathGeneration)) return;
					pending.replay = false;
					const heldArgs = [this.presentPath(pending.path)];
					if (pending.stats) heldArgs.push(pending.stats);
					this.context.publish(EVENTS.CHANGE, heldArgs);
				};
				pending.held = {
					timer: this.setTimeout(release, EMPTY_FILE_HOLD),
					release
				};
				return;
			}
		}
		if (options.alwaysStat && stats === void 0 && (event === EVENTS.ADD || event === EVENTS.ADD_DIR || event === EVENTS.CHANGE)) {
			const fullPath = options.cwd ? node_path$1.join(options.cwd, path) : path;
			try {
				stats = await (0, node_fs_promises.stat)(fullPath);
			} catch (error) {
				this.context.handleError(error);
			}
			if (!stats || !this.context.lifecycle.isActive(generation) || !this.context.isPathGenerationActive(logicalKey, pathGeneration)) return;
			args.push(stats);
		}
		this.context.publish(event, args);
	}
	throttle(actionType, path, timeout, onRelease) {
		let action = this.throttled.get(actionType);
		if (!action) {
			action = /* @__PURE__ */ new Map();
			this.throttled.set(actionType, action);
		}
		const key = actionType === "readdir" ? path : logicalPathKey(path);
		const active = action.get(key);
		if (active) {
			active.count += 1;
			return false;
		}
		let timeoutObject;
		const clear = (invokeRelease = true) => {
			const item = action.get(key);
			const count = (item === null || item === void 0 ? void 0 : item.count) ?? 0;
			action.delete(key);
			this.context.scheduler.clearTimeout(timeoutObject);
			if (item) this.context.scheduler.clearTimeout(item.timeoutObject);
			if (invokeRelease && onRelease) onRelease(count);
			return count;
		};
		timeoutObject = this.setTimeout(clear, timeout);
		const throttler = {
			timeoutObject,
			clear,
			count: 0
		};
		action.set(key, throttler);
		return throttler;
	}
	awaitWriteFinish(path, threshold, event, awfEmit, logicalKey) {
		const awf = this.context.options.awaitWriteFinish;
		if (typeof awf !== "object") return;
		const pollInterval = awf.pollInterval;
		let timeoutHandler;
		let fullPath = path;
		if (this.context.options.cwd && !node_path$1.isAbsolute(path)) fullPath = node_path$1.join(this.context.options.cwd, path);
		const writeKey = logicalKey ?? logicalPathKey(fullPath);
		if (this.pendingWrites.has(writeKey)) return;
		const generation = this.context.lifecycle.generation;
		const pending = {
			lastChange: this.context.scheduler.now(),
			cancelWait: () => {
				if (this.pendingWrites.get(writeKey) === pending) this.pendingWrites.delete(writeKey);
				this.context.scheduler.clearTimeout(timeoutHandler);
				return event;
			}
		};
		const isCurrent = () => this.context.lifecycle.isActive(generation) && this.pendingWrites.get(writeKey) === pending;
		const inspect = (previous) => {
			const task = (async () => {
				let current;
				try {
					current = await (0, node_fs_promises.stat)(fullPath);
				} catch (error) {
					if (!isCurrent()) return;
					if (isMissingError(error)) {
						this.context.remove(node_path$1.dirname(fullPath), node_path$1.basename(fullPath));
						if (this.pendingWrites.get(writeKey) === pending) pending.cancelWait();
					} else {
						this.pendingWrites.delete(writeKey);
						awfEmit(error);
					}
					return;
				}
				if (!isCurrent()) return;
				const now = this.context.scheduler.now();
				if (previous && current.size !== previous.size) pending.lastChange = now;
				if (now - pending.lastChange >= threshold) {
					this.pendingWrites.delete(writeKey);
					awfEmit(void 0, current);
				} else timeoutHandler = this.setTimeout(() => inspect(current), pollInterval);
			})();
			this.context.lifecycle.track(task);
		};
		this.pendingWrites.set(writeKey, pending);
		timeoutHandler = this.setTimeout(inspect, pollInterval);
	}
	cancelPath(path) {
		var _this$pendingWrites$g, _readdirEntries$get, _readdirEntries$get2;
		const logicalKey = logicalPathKey(path);
		const pendingUnlink = this.pendingUnlinks.get(logicalKey);
		if (pendingUnlink) {
			this.context.scheduler.clearTimeout(pendingUnlink.timer);
			this.pendingUnlinks.delete(logicalKey);
		}
		(_this$pendingWrites$g = this.pendingWrites.get(logicalKey)) === null || _this$pendingWrites$g === void 0 || _this$pendingWrites$g.cancelWait();
		this.dropPendingChange(logicalKey);
		this.dropHeldAdd(logicalKey);
		[
			"watch",
			"add",
			"remove",
			"change"
		].forEach((actionType) => {
			var _this$throttled$get2;
			(_this$throttled$get2 = this.throttled.get(actionType)) === null || _this$throttled$get2 === void 0 || (_this$throttled$get2 = _this$throttled$get2.get(logicalKey)) === null || _this$throttled$get2 === void 0 || _this$throttled$get2.clear(false);
		});
		const readdirEntries = this.throttled.get("readdir");
		readdirEntries === null || readdirEntries === void 0 || (_readdirEntries$get = readdirEntries.get(logicalKey)) === null || _readdirEntries$get === void 0 || _readdirEntries$get.clear(false);
		readdirEntries === null || readdirEntries === void 0 || (_readdirEntries$get2 = readdirEntries.get(`${logicalPathKey(node_path$1.dirname(logicalKey))}\0${node_path$1.basename(logicalKey)}`)) === null || _readdirEntries$get2 === void 0 || _readdirEntries$get2.clear(false);
	}
	cancelWhere(contains) {
		[.../* @__PURE__ */ new Set([
			...this.pendingUnlinks.keys(),
			...this.pendingWrites.keys(),
			...this.pendingChanges.keys(),
			...this.heldAdds.keys()
		])].filter(contains).forEach((path) => this.cancelPath(path));
		this.throttled.forEach((entries, actionType) => {
			[...entries.keys()].filter((key) => contains(actionType === "readdir" ? key.split("\0", 1)[0] : key)).forEach((key) => {
				var _entries$get;
				return (_entries$get = entries.get(key)) === null || _entries$get === void 0 ? void 0 : _entries$get.clear(false);
			});
		});
	}
	close() {
		this.pendingWrites.forEach((pending) => pending.cancelWait());
		this.pendingUnlinks.forEach(({ timer }) => this.context.scheduler.clearTimeout(timer));
		this.pendingUnlinks.clear();
		this.pendingChanges.forEach(({ held }) => this.context.scheduler.clearTimeout(held === null || held === void 0 ? void 0 : held.timer));
		this.pendingChanges.clear();
		this.heldAdds.forEach(({ timer }) => this.context.scheduler.clearTimeout(timer));
		this.heldAdds.clear();
		this.throttled.forEach((entries) => {
			entries.forEach((throttler) => throttler.clear(false));
		});
		this.throttled.clear();
	}
};
// ../../../node_modules/.pnpm/chokidar@6.0.0/node_modules/chokidar/reconcile.js
var EV = EVENTS;
var RECURSIVE_TRIGGER_BUFFER_LIMIT = 1024;
var MAX_NATIVE_RESUBSCRIBES = 3;
var FALLBACK_SUBSCRIBE_CONCURRENCY = 16;
var EXACT_CANDIDATE = Object.freeze({});
/** An invalidation with no name: reconcile the whole subscribed path. */
function recoveryTrigger(resource) {
	return {
		kind: "native",
		resource,
		rawEvent: EV.CHANGE,
		relativePath: null,
		sequence: Number.MAX_SAFE_INTEGER,
		observedAt: backendNow()
	};
}
function sameMappedFileSnapshot(left, right) {
	if (left === false || right === false) return left === right;
	return left.size === right.size && left.mtimeMs === right.mtimeMs && left.ctimeMs === right.ctimeMs && left.ino === right.ino && left.mode === right.mode;
}
var ReplayBuffer = class {
	entries = [];
	overflow;
	limit;
	constructor(limit) {
		this.limit = limit;
	}
	get overflowed() {
		return this.overflow !== void 0;
	}
	push(value) {
		if (this.entries.length < this.limit && !this.overflowed) this.entries.push(value);
		else this.overflow = value;
	}
	clear() {
		this.entries.length = 0;
		this.overflow = void 0;
	}
};
function consumeDirectoryStream(stream, onEntry) {
	const tasks = [];
	stream.on("data", (entry) => {
		let result;
		try {
			result = onEntry(entry);
		} catch (error) {
			result = Promise.reject(error);
		}
		if (!result) return;
		tasks.push(Promise.resolve(result));
	});
	return new Promise((resolve) => {
		stream.once("end", () => resolve({ complete: true }));
		stream.once("close", () => resolve({ complete: false }));
		stream.once(EV.ERROR, (error) => resolve({
			complete: false,
			error
		}));
	}).then(async ({ complete, error }) => {
		const failures = (await Promise.allSettled(tasks)).filter((result) => result.status === "rejected").map((result) => result.reason);
		return {
			complete: complete && failures.length === 0,
			error,
			failures
		};
	});
}
var binaryExtensions = new Set(`3dm 3ds 3g2 3gp 7z a aac adp afdesign afphoto afpub ai aif aiff alz ape apk appimage ar arj asf au avi bak baml bh bin bk bmp btif bz2 bzip2 cab caf cgm class cmx cpio cr2 cur dat dcm deb dex djvu dll dmg dng doc docm docx dot dotm dra ds_store dsk dts dtshd dvb dwg dxf ecelp4800 ecelp7470 ecelp9600 egg eol eot epub exe f4v fbs fh fla flac flatpak fli flv fpx fst fvt g3 gh gif graffle gz gzip h261 h263 h264 icns ico ief img ipa iso jar jpeg jpg jpgv jpm jxr key ktx lha lib lvp lz lzh lzma lzo m3u m4a m4v mar mdi mht mid midi mj2 mka mkv mmr mng mobi mov movie mp3 mp4 mp4a mpeg mpg mpga mxu nef npx numbers nupkg o odp ods odt oga ogg ogv otf ott pages pbm pcx pdb pdf pea pgm pic png pnm pot potm potx ppa ppam ppm pps ppsm ppsx ppt pptm pptx psd pya pyc pyo pyv qt rar ras raw resources rgb rip rlc rmf rmvb rpm rtf rz s3m s7z scpt sgi shar snap sil sketch slk smv snk so stl suo sub swf tar tbz tbz2 tga tgz thmx tif tiff tlz ttc ttf txz udf uvh uvi uvm uvp uvs uvu viv vob war wav wax wbmp wdp weba webm webp whl wim wm wma wmv wmx woff woff2 wrm wvx xbm xif xla xlam xls xlsb xlsm xlsx xlt xltm xltx xm xmind xpi xpm xwd xz z zip zipx`.split(" "));
function isBinaryPath(filePath) {
	return binaryExtensions.has(node_path$1.extname(filePath).slice(1).toLowerCase());
}
/** The only scanner, subscriber, and filesystem transition engine. */
var ObservationEngine = class {
	fsw;
	reportError;
	constructor(fsW) {
		this.fsw = fsW;
		this.reportError = (error) => fsW.handleError(error);
	}
	/**
	* Watch a path with the owned polling scheduler or fs.watch.
	* @param path to file or dir
	* @param listener on fs change
	* @returns closer for the watcher instance
	*/
	subscribePath(path, listener, initialStats, mapRelative = false, queueScope = path) {
		const opts = this.fsw.options;
		const basename = node_path$1.basename(path);
		const absolutePath = node_path$1.resolve(path);
		const options = { persistent: opts.persistent };
		const generation = this.fsw.lifecycle.generation;
		let active = true;
		const trackedListener = (watchedPath, stats, trigger) => {
			if (!active || !this.fsw.lifecycle.isActive(generation)) return;
			return listener(watchedPath, stats, trigger);
		};
		const publish = (trigger) => {
			this.reconcileBackendTrigger(path, mapRelative, trigger, (candidate) => trackedListener(candidate, trigger.kind === "poll" && !isMissingObservation(trigger.current) ? trigger.current : void 0, trigger), () => active && this.fsw.lifecycle.isActive(generation), true, queueScope);
		};
		let subscription;
		let resubscribes = 0;
		const subscribeNative = () => setFsWatchListener(path, absolutePath, options, {
			publish: (trigger) => {
				resubscribes = 0;
				publish(trigger);
			},
			errHandler: this.reportError,
			rawEmitter: (...args) => this.fsw.emitRaw(...args),
			failure: () => {
				if (!active || !this.fsw.lifecycle.isActive(generation)) return;
				subscription = resubscribes++ < MAX_NATIVE_RESUBSCRIBES ? subscribeNative() : void 0;
				publish(recoveryTrigger(absolutePath));
			}
		}, this.fsw.lifecycle.abortController.signal);
		if (opts.backendCapabilities.polling) subscription = setPollingListener(path, absolutePath, {
			interval: opts.pollingInterval !== opts.pollingBinaryInterval && isBinaryPath(basename) ? opts.pollingBinaryInterval : opts.pollingInterval,
			persistent: opts.persistent
		}, this.fsw.scheduler, {
			publish,
			errHandler: this.reportError,
			rawEmitter: (...args) => this.fsw.emitRaw(...args)
		}, initialStats, this.fsw.lifecycle.abortController.signal);
		else subscription = subscribeNative();
		if (!subscription) return;
		return () => {
			if (!active) return;
			active = false;
			return subscription === null || subscription === void 0 ? void 0 : subscription.close();
		};
	}
	/**
	* Watch a followed file symlink through the target's parent directory.
	* macOS also starts a one-shot exact-target fallback: FSEvents can omit the
	* first directory callback immediately after a subscription is established.
	*/
	subscribeMappedFile(logicalPath, targetPath, helper, depth, useExactFallback = isMacos) {
		if (this.fsw.options.backendCapabilities.polling) return;
		const targetDirectory = node_path$1.dirname(targetPath);
		const targetKey = logicalPathKey(targetPath);
		const logicalParent = node_path$1.dirname(logicalPath);
		const generation = this.fsw.lifecycle.generation;
		let active = true;
		let exactActive = useExactFallback;
		let suppressDirectoryEcho = false;
		let fallbackSnapshot;
		let directorySubscription;
		let exactSubscription;
		const isActive = () => active && this.fsw.lifecycle.isActive(generation) && this.isHelperActive(helper, logicalPath);
		const matchesTarget = (relativePath) => {
			if (relativePath === null) return true;
			const candidateKey = logicalPathKey(node_path$1.isAbsolute(relativePath) ? relativePath : node_path$1.resolve(targetDirectory, relativePath));
			return isWindows ? candidateKey.toLowerCase() === targetKey.toLowerCase() : candidateKey === targetKey;
		};
		const retireExact = () => {
			if (!exactActive) return;
			exactActive = false;
			if (exactSubscription) exactSubscription.close();
		};
		const publish = (source, trigger) => {
			if (trigger.kind !== "native" || !matchesTarget(trigger.relativePath) || !isActive()) return;
			const deduplicateAgainstFallback = source === "directory" && suppressDirectoryEcho;
			if (source === "directory") {
				suppressDirectoryEcho = false;
				retireExact();
			} else if (directorySubscription) {
				suppressDirectoryEcho = true;
				retireExact();
			}
			this.reconcileBackendTrigger(targetDirectory, true, trigger, async () => {
				if (deduplicateAgainstFallback && fallbackSnapshot !== void 0) {
					const current = await this.mappedFileSnapshot(targetPath);
					if (current !== void 0 && sameMappedFileSnapshot(fallbackSnapshot, current)) return;
				}
				await this.reconcileNativeTrigger(logicalParent, helper, trigger, logicalPath, depth - 1, EXACT_CANDIDATE);
				if (source === "exact") fallbackSnapshot = await this.mappedFileSnapshot(targetPath);
			}, isActive, false, logicalPath);
		};
		let resubscribes = 0;
		const handlers = (source) => ({
			publish: (trigger) => {
				if (source === "directory") resubscribes = 0;
				publish(source, trigger);
			},
			errHandler: this.reportError,
			rawEmitter: (event, relativePath) => {
				if ((source === "directory" || exactActive) && matchesTarget(relativePath) && isActive()) this.fsw.emitRaw(event, relativePath, { watchedPath: logicalPath });
			},
			failure: () => {
				if (source === "exact") {
					exactSubscription = void 0;
					exactActive = false;
					return;
				}
				directorySubscription = void 0;
				if (!isActive()) return;
				if (resubscribes++ < MAX_NATIVE_RESUBSCRIBES) directorySubscription = subscribe(source);
				publish(source, recoveryTrigger(node_path$1.resolve(targetDirectory)));
			}
		});
		const subscribe = (source) => {
			const path = source === "directory" ? targetDirectory : targetPath;
			return setFsWatchListener(path, node_path$1.resolve(path), { persistent: this.fsw.options.persistent }, handlers(source), this.fsw.lifecycle.abortController.signal);
		};
		directorySubscription = subscribe("directory");
		exactSubscription = useExactFallback ? subscribe("exact") : void 0;
		if (!exactSubscription) exactActive = false;
		if (!directorySubscription && !exactSubscription) return;
		return async () => {
			if (!active) return;
			active = false;
			const subscriptions = [directorySubscription, exactSubscription].filter((subscription) => subscription !== void 0);
			await Promise.allSettled(subscriptions.map((subscription) => subscription.close()));
		};
	}
	async mappedFileSnapshot(path) {
		try {
			return await (0, node_fs_promises.lstat)(path);
		} catch (error) {
			if (isMissingError(error)) return false;
			this.reportError(error);
			return;
		}
	}
	/**
	* macOS can follow an exact symlink handle and miss the link's own removal.
	* Check only link existence so target-directory activity stays invisible when
	* followSymlinks is disabled.
	*/
	watchSymlinkDeletion(path, force = false) {
		if (!isMacos && !force || this.fsw.options.backendCapabilities.polling) return;
		const fsw = this.fsw;
		const generation = fsw.lifecycle.generation;
		const directory = node_path$1.dirname(path);
		const basename = node_path$1.basename(path);
		let active = true;
		let timer;
		const schedule = () => {
			timer = fsw.scheduler.setTimeout(() => {
				timer = void 0;
				(async () => {
					try {
						await (0, node_fs_promises.lstat)(path);
					} catch (error) {
						if (!active || !fsw.lifecycle.isActive(generation)) return;
						if (isMissingError(error)) {
							active = false;
							fsw.removePath(directory, basename);
							return;
						}
						this.reportError(error);
					}
					if (active && fsw.lifecycle.isActive(generation)) schedule();
				})();
			}, fsw.options.pollingInterval);
			if (!fsw.options.persistent) timer.unref();
		};
		schedule();
		return () => {
			if (!active) return;
			active = false;
			fsw.scheduler.clearTimeout(timer);
			timer = void 0;
		};
	}
	/**
	* Map one backend notification into a logical candidate and serialize its
	* filesystem reconciliation in the owning watcher instance.
	*/
	reconcileBackendTrigger(scope, mapRelative, trigger, reconcile, isActive = () => true, coalesce = true, queueScope = scope) {
		let candidate = scope;
		if (mapRelative && trigger.kind === "native" && trigger.relativePath !== null) {
			const resolved = resolveRecursiveCandidate(scope, trigger.relativePath);
			if (!resolved) {
				this.reportError(/* @__PURE__ */ new Error(`Watcher reported a path outside its root: ${trigger.relativePath}`));
				return Promise.resolve();
			}
			candidate = resolved;
		}
		if (!isActive() || this.fsw.isUnwatched(candidate)) return Promise.resolve();
		const rootKey = logicalPathKey(queueScope);
		const candidateKey = logicalPathKey(candidate);
		return this.fsw.reconciliation.enqueue(rootKey, async () => {
			if (!isActive() || this.fsw.isUnwatched(candidateKey)) return;
			await reconcile(candidate);
		}, coalesce ? candidateKey : false);
	}
	/**
	* Watch a file and emit add event if warranted.
	* @returns closer for the watcher instance
	*/
	handleFile(file, stats, initialAdd, watchResource = true, trigger, initialRecursive = false, retainObservation = false) {
		if (this.fsw.closed) return;
		const dirname = node_path$1.dirname(file);
		const basename = node_path$1.basename(file);
		const parent = this.fsw.tree.getDirectory(dirname);
		let prevStats = stats;
		if (parent.has(basename)) return;
		const pathGeneration = this.fsw.capturePathGeneration();
		const isActive = () => this.fsw.isPathGenerationActive(file, pathGeneration);
		const listener = async (_path, newStats) => {
			if (!newStats || newStats.mtimeMs === 0) try {
				const newStats = prevStats.isSymbolicLink() && !this.fsw.options.followSymlinks ? await (0, node_fs_promises.lstat)(file) : await (0, node_fs_promises.stat)(file);
				if (!isActive()) return;
				const at = newStats.atimeMs;
				const mt = newStats.mtimeMs;
				if (!at || at <= mt || mt !== prevStats.mtimeMs) this.fsw.emitEvent(EV.CHANGE, file, newStats);
				this.fsw.tree.recordObserved(file, newStats, "change");
				prevStats = newStats;
			} catch (error) {
				if (!isActive()) return;
				if (isMissingError(error)) this.fsw.removePath(dirname, basename);
				else this.reportError(error);
			}
			else if (parent.has(basename)) {
				const at = newStats.atimeMs;
				const mt = newStats.mtimeMs;
				if (!at || at <= mt || mt !== prevStats.mtimeMs) this.fsw.emitEvent(EV.CHANGE, file, newStats);
				this.fsw.tree.recordObserved(file, newStats, "change");
				prevStats = newStats;
			}
		};
		const closer = watchResource && this.fsw.options.backendCapabilities.polling ? this.subscribePath(file, listener, stats) : void 0;
		parent.add(basename);
		this.fsw.tree.recordObserved(file, stats, "add", trigger, initialRecursive, retainObservation);
		if (!(initialAdd && this.fsw.options.ignoreInitial) && !this.fsw.isIgnored(file, stats)) this.fsw.emitEvent(EV.ADD, file, stats);
		return closer;
	}
	/**
	* Handle symlinks encountered while reading a dir.
	* @param entry returned by readdirp
	* @param directory path of dir being read
	* @param path of this item
	* @param item basename of this item
	* @returns true if no more processing is needed for this entry.
	*/
	async handleSymlink(entry, directory, path, item, initialAdd, wh) {
		if (this.fsw.closed || wh && !this.isHelperActive(wh, path)) return;
		const full = logicalPathKey(entry.fullPath);
		const dir = this.fsw.tree.getDirectory(directory);
		if (!this.fsw.options.followSymlinks) {
			let linkPath;
			try {
				linkPath = await (0, node_fs_promises.readlink)(path);
			} catch (error) {
				if (!isMissingError(error)) this.reportError(error);
				return true;
			}
			if (this.fsw.closed || wh && !this.isHelperActive(wh, path)) return true;
			if (dir.has(item)) {
				if (this.fsw.tree.symlinkPaths.get(full) !== linkPath) {
					this.fsw.tree.symlinkPaths.set(full, linkPath);
					this.fsw.emitEvent(EV.CHANGE, path, entry.stats);
				}
			} else {
				dir.add(item);
				this.fsw.tree.symlinkPaths.set(full, linkPath);
				this.fsw.tree.recordObserved(path, entry.stats, "add", wh === null || wh === void 0 ? void 0 : wh.observationTrigger, initialAdd && Boolean(wh === null || wh === void 0 ? void 0 : wh.recursiveRoot));
				if (!(initialAdd && this.fsw.options.ignoreInitial)) this.fsw.emitEvent(EV.ADD, path, entry.stats);
			}
			return true;
		}
		if (this.fsw.tree.symlinkPaths.has(full)) return true;
		this.fsw.tree.symlinkPaths.set(full, true);
	}
	readDirectory(directory, initialAdd, wh, target, dir, depth) {
		if (!this.isHelperActive(wh, directory)) return;
		directory = node_path$1.join(directory, "");
		const directoryKey = logicalPathKey(directory);
		const previous = this.fsw.tree.getDirectory(wh.watchPath);
		const current = /* @__PURE__ */ new Set();
		const stream = this.fsw.createScanStream(directory, {
			fileFilter: (entry) => wh.filterPath(entry),
			directoryFilter: (entry) => wh.filterDir(entry)
		});
		if (!stream) return;
		return consumeDirectoryStream(stream, (entry) => {
			if (!this.isHelperActive(wh, directory)) return;
			const stats = entry.stats;
			if (!stats) return;
			const item = entry.path;
			let path = node_path$1.join(directory, item);
			if (!this.isHelperActive(wh, path)) return;
			current.add(item);
			const shouldAdd = item === target || !target && !previous.has(item);
			if (target === void 0 && !stats.isSymbolicLink() && !stats.isDirectory()) {
				if (!shouldAdd) return;
				path = node_path$1.join(dir, node_path$1.relative(dir, path));
				const closer = this.handleFile(path, stats, initialAdd, !wh.recursiveRoot, wh.observationTrigger, initialAdd && Boolean(wh.recursiveRoot));
				if (closer) this.fsw.addPathCloser(path, closer);
				return;
			}
			return (async () => {
				if (stats.isSymbolicLink() && await this.handleSymlink(entry, directory, path, item, initialAdd, wh)) return;
				if (!this.isHelperActive(wh, path)) return;
				if (shouldAdd) {
					path = node_path$1.join(dir, node_path$1.relative(dir, path));
					await this.addPathOnce(path, initialAdd, wh, depth + 1);
				}
			})();
		}).then(async ({ complete, error, failures }) => {
			failures.forEach(this.reportError);
			if (error) {
				if (isMissingError(error) && this.isHelperActive(wh, directory)) {
					const affectedPath = target ? node_path$1.join(directory, target) : directory;
					let disappeared = false;
					let becameNonDirectory = false;
					try {
						const currentStats = target ? await (0, node_fs_promises.lstat)(affectedPath) : await (0, node_fs_promises.stat)(affectedPath);
						becameNonDirectory = !target && !currentStats.isDirectory();
					} catch (stateError) {
						if (isMissingError(stateError)) disappeared = true;
						else this.reportError(stateError);
					}
					if (target) {
						if (disappeared && previous.has(target)) this.fsw.removePath(directory, target);
					} else if ((disappeared || becameNonDirectory) && this.fsw.tree.watched.has(directoryKey)) {
						this.fsw.removePath(node_path$1.dirname(directory), node_path$1.basename(directory), true);
						if (becameNonDirectory) await this.addPathOnce(directory, false, wh, depth);
					}
				} else this.reportError(error);
			}
			if (!complete || !this.isHelperActive(wh, directory)) return;
			await Promise.all(previous.getChildren().filter((item) => !current.has(item)).map((item) => this.removeIfMissing(wh, directory, item, previous)));
		});
	}
	async removeIfMissing(wh, directory, item, entry) {
		const path = node_path$1.join(directory, item);
		if (!this.isHelperActive(wh, path)) return;
		try {
			await (0, node_fs_promises.lstat)(path);
			return;
		} catch (error) {
			if (!isMissingError(error)) return;
		}
		if (this.isHelperActive(wh, path) && entry.has(item)) this.fsw.removePath(directory, item);
	}
	/**
	* Populate the logical directory tree beneath one native recursive watcher.
	* Regular entries are consumed synchronously from readdirp's stat-bearing
	* stream; only symlinks need the full per-path add machinery.
	*/
	scanRecursiveTree(dir, initialAdd, wh, baseDepth, rescan) {
		if (!this.isHelperActive(wh, dir)) return;
		const fsw = this.fsw;
		const maxDepth = fsw.options.depth;
		const remainingDepth = maxDepth === void 0 ? void 0 : maxDepth - baseDepth;
		const stream = fsw.createScanStream(dir, {
			fileFilter: (entry) => wh.filterPath(entry),
			directoryFilter: (entry) => {
				var _entry$stats;
				return !((_entry$stats = entry.stats) === null || _entry$stats === void 0 ? void 0 : _entry$stats.isSymbolicLink()) && wh.filterDir(entry);
			},
			depth: remainingDepth
		});
		if (!stream) return;
		return consumeDirectoryStream(stream, (entry) => {
			if (!this.isHelperActive(wh, dir)) return;
			const stats = entry.stats;
			if (!stats) return;
			const path = node_path$1.join(dir, entry.path);
			if (!this.isHelperActive(wh, path)) return;
			const directory = node_path$1.dirname(path);
			const item = node_path$1.basename(path);
			if (rescan) {
				rescan.seen.add(logicalPathKey(path));
				if (stats.isDirectory()) rescan.directories.push(path);
			}
			if (stats.isSymbolicLink()) return (async () => {
				if (await this.handleSymlink(entry, directory, path, item, initialAdd, wh)) return;
				if (!this.isHelperActive(wh, path)) return;
				const entryDepth = baseDepth + entry.path.split(/[/\\]/).length;
				await this.addPathOnce(path, initialAdd, wh, entryDepth);
			})();
			const parent = fsw.tree.getDirectory(directory);
			if (parent.has(item)) {
				if (rescan && stats.isFile() && fsw.tree.changedSinceObserved(path, stats)) {
					fsw.tree.recordObserved(path, stats, "change", void 0, false, true);
					fsw.emitEvent(EV.CHANGE, path, stats);
				}
				return;
			}
			parent.add(item);
			const isDirectory = stats.isDirectory();
			if (isDirectory) fsw.tree.getDirectory(path);
			fsw.tree.recordObserved(path, stats, "add", wh.observationTrigger, initialAdd);
			if (!(initialAdd && fsw.options.ignoreInitial)) fsw.emitEvent(isDirectory ? EV.ADD_DIR : EV.ADD, path, stats);
		}).then((outcome) => {
			if (outcome.error) this.reportError(outcome.error);
			outcome.failures.forEach(this.reportError);
			if (rescan) rescan.complete = outcome.complete;
		});
	}
	/**
	* Reconcile a whole recursive root after an invalidation that names no path
	* (a backend buffer overflow) or a replay buffer overflow. A shallow root
	* listing would miss every change below the first level.
	*/
	async rescanRecursiveTree(dir, wh, baseDepth) {
		const rescan = {
			seen: /* @__PURE__ */ new Set(),
			directories: [dir],
			complete: false
		};
		await this.scanRecursiveTree(dir, false, wh, baseDepth, rescan);
		if (!rescan.complete || !this.isHelperActive(wh, dir)) return;
		const missing = [];
		for (const directory of rescan.directories) {
			var _this$fsw$tree$peekDi;
			for (const item of ((_this$fsw$tree$peekDi = this.fsw.tree.peekDirectory(directory)) === null || _this$fsw$tree$peekDi === void 0 ? void 0 : _this$fsw$tree$peekDi.getChildren()) ?? []) {
				const path = node_path$1.join(directory, item);
				if (!rescan.seen.has(logicalPathKey(path))) missing.push(path);
			}
		}
		missing.sort((left, right) => left.length - right.length);
		for (const path of missing) {
			const entry = this.fsw.tree.peekDirectory(node_path$1.dirname(path));
			if (entry === null || entry === void 0 ? void 0 : entry.has(node_path$1.basename(path))) await this.removeIfMissing(wh, node_path$1.dirname(path), node_path$1.basename(path), entry);
		}
	}
	isHelperActive(wh, path = wh.watchPath) {
		return this.fsw.isPathGenerationActive(path, wh.pathGeneration);
	}
	candidateDepth(root, candidate) {
		const relative = node_path$1.relative(root, candidate);
		return relative ? relative.split(node_path$1.sep).length : 0;
	}
	candidateIgnored(root, candidate, stats) {
		const relative = node_path$1.relative(root, candidate);
		let ancestor = root;
		if (this.fsw.isIgnored(ancestor)) return true;
		if (relative) {
			const parts = relative.split(node_path$1.sep);
			for (let index = 0; index < parts.length - 1; index++) {
				ancestor = node_path$1.join(ancestor, parts[index]);
				if (this.fsw.isIgnored(ancestor)) return true;
			}
		}
		return this.fsw.isIgnored(candidate, stats);
	}
	async highestMissingPath(root, candidate) {
		let missing = candidate;
		let ancestor = node_path$1.dirname(candidate);
		while (true) {
			try {
				await (0, node_fs_promises.lstat)(ancestor);
				return missing;
			} catch (error) {
				if (!isMissingError(error)) {
					this.reportError(error);
					return missing;
				}
			}
			missing = ancestor;
			if (ancestor === root) return missing;
			const parent = node_path$1.dirname(ancestor);
			if (parent === ancestor) return missing;
			ancestor = parent;
		}
	}
	async reconcileNativeTrigger(root, rootHelper, trigger, candidateOverride, baseDepth = 0, exact) {
		const fsw = this.fsw;
		if (!this.isHelperActive(rootHelper, root)) return;
		let localHelper;
		const helper = () => localHelper ??= rootHelper.withObservation(trigger);
		const candidate = candidateOverride ?? (trigger.relativePath === null ? root : resolveRecursiveCandidate(root, trigger.relativePath));
		if (!candidate) {
			this.reportError(/* @__PURE__ */ new Error(`Native watcher reported a path outside its root: ${trigger.relativePath}`));
			return;
		}
		const depth = baseDepth + this.candidateDepth(root, candidate);
		const maxDepth = fsw.options.depth;
		if (maxDepth !== void 0 && depth > maxDepth + 1) return;
		if (this.candidateIgnored(root, candidate)) return;
		let stats;
		try {
			stats = await (0, node_fs_promises.lstat)(candidate);
		} catch (error) {
			if (!isMissingError(error)) {
				this.reportError(error);
				if (exact) return;
				const ancestor = candidate === root ? root : node_path$1.dirname(candidate);
				const ancestorDepth = Math.max(0, baseDepth + this.candidateDepth(root, ancestor));
				await this.readDirectory(ancestor, false, helper().fork(ancestor), void 0, ancestor, ancestorDepth);
				return;
			}
			if (fsw.closed) return;
			const missingPath = candidate === root ? root : await this.highestMissingPath(root, candidate);
			if (fsw.closed) return;
			if (missingPath === root) {
				var _exact$onRootMissing;
				fsw.removePath(node_path$1.dirname(root), node_path$1.basename(root), true);
				exact === null || exact === void 0 || (_exact$onRootMissing = exact.onRootMissing) === null || _exact$onRootMissing === void 0 || _exact$onRootMissing.call(exact);
				return;
			}
			const parentPath = node_path$1.dirname(missingPath);
			const item = node_path$1.basename(missingPath);
			if (fsw.tree.getDirectory(parentPath).has(item)) fsw.removePath(parentPath, item);
			else if (!exact) await this.readDirectory(parentPath, false, helper().fork(parentPath), void 0, parentPath, Math.max(0, baseDepth + this.candidateDepth(root, parentPath)));
			return;
		}
		if (!this.isHelperActive(rootHelper, candidate) || this.candidateIgnored(root, candidate, stats)) return;
		if (!stats.isDirectory() && !(stats.isSymbolicLink() && fsw.options.followSymlinks)) {
			const initialCreate = fsw.tree.consumeInitialCreate(candidate, stats, trigger, fsw.options.ignoreInitial);
			if (initialCreate !== void 0) {
				if (initialCreate) fsw.emitEvent(initialCreate, candidate, stats);
				return;
			}
		}
		if (candidate === root) {
			if (!stats.isDirectory()) return;
			if (rootHelper.recursiveRoot === root) await this.rescanRecursiveTree(root, helper(), baseDepth);
			else await this.readDirectory(root, false, helper(), void 0, root, baseDepth);
			return;
		}
		const parentPath = node_path$1.dirname(candidate);
		const item = node_path$1.basename(candidate);
		const parent = fsw.tree.getDirectory(parentPath);
		const tracked = parent.has(item);
		if (stats.isSymbolicLink()) {
			if (!fsw.options.followSymlinks) {
				let target = true;
				try {
					target = await (0, node_fs_promises.readlink)(candidate);
				} catch {}
				if (!tracked) parent.add(item);
				fsw.tree.symlinkPaths.set(logicalPathKey(candidate), target);
				if (!tracked || !fsw.tree.isDuplicateObservation(candidate, stats, trigger)) fsw.emitEvent(tracked ? EV.CHANGE : EV.ADD, candidate, stats);
				if (!tracked) fsw.tree.recordObserved(candidate, stats, "add", trigger);
				return;
			}
			const logicalKey = logicalPathKey(candidate);
			const previousTarget = fsw.tree.symlinkPaths.get(logicalKey);
			let currentTarget;
			try {
				currentTarget = await (0, node_fs_promises.realpath)(candidate);
			} catch (error) {
				if (!isMissingError(error)) {
					this.reportError(error);
					return;
				}
			}
			if (tracked && typeof previousTarget === "string" && (currentTarget === void 0 || logicalPathKey(previousTarget) !== logicalPathKey(currentTarget))) {
				var _fsw$tree$observed$ge;
				const previousKind = (_fsw$tree$observed$ge = fsw.tree.observed.get(logicalKey)) === null || _fsw$tree$observed$ge === void 0 ? void 0 : _fsw$tree$observed$ge.kind;
				fsw.removePath(parentPath, item, previousKind === "directory");
				if (!currentTarget || !this.isHelperActive(rootHelper, candidate)) return;
				const linkHelper = helper().fork(candidate);
				linkHelper.recursiveRoot = void 0;
				await this.addPathOnce(candidate, false, linkHelper, depth);
				return;
			}
			const initialCreate = fsw.tree.consumeInitialCreate(candidate, stats, trigger, fsw.options.ignoreInitial);
			if (initialCreate !== void 0) {
				if (initialCreate) {
					fsw.closePath(candidate, true);
					const linkHelper = helper().fork(candidate);
					linkHelper.recursiveRoot = void 0;
					await this.addPathOnce(candidate, false, linkHelper, depth);
				}
				return;
			}
			if (!tracked) {
				const linkHelper = helper().fork(candidate);
				linkHelper.recursiveRoot = void 0;
				await this.addPathOnce(candidate, false, linkHelper, depth);
			} else fsw.emitEvent(EV.CHANGE, candidate, stats);
			return;
		}
		if (stats.isDirectory()) {
			const directoryHelper = helper().fork(candidate);
			const initialCreate = fsw.tree.consumeInitialCreate(candidate, stats, trigger, fsw.options.ignoreInitial);
			if (initialCreate !== void 0) {
				if (initialCreate) {
					fsw.closePath(candidate, true);
					await this.addPathOnce(candidate, false, directoryHelper, depth);
				}
				return;
			}
			if (!tracked) await this.addPathOnce(candidate, false, directoryHelper, depth);
			else if (fsw.tree.replacedSinceObserved(candidate, stats)) {
				fsw.removePath(parentPath, item, true);
				await this.addPathOnce(candidate, false, directoryHelper, depth);
			} else if (maxDepth === void 0 || depth <= maxDepth) await this.readDirectory(candidate, false, directoryHelper, void 0, candidate, depth);
			return;
		}
		if (!tracked) await this.addPathOnce(candidate, false, helper(), depth);
		else if (!fsw.tree.isDuplicateObservation(candidate, stats, trigger)) fsw.emitEvent(EV.CHANGE, candidate, stats);
	}
	/**
	* Keep a Windows parent handle for a directly watched directory. Windows can
	* silently retire the directory's own handle when an empty root is removed;
	* its parent still receives the namespace transition and can reconcile it.
	*/
	watchRootParent(dir, wh) {
		if (!this.fsw.options.backendCapabilities.perDirectory || !isWindows) return;
		const parentPath = node_path$1.dirname(dir);
		if (node_path$1.resolve(parentPath) === node_path$1.resolve(dir)) return;
		const canonicalParent = node_path$1.normalize(node_path$1.toNamespacedPath(node_path$1.resolve(parentPath))).toLowerCase();
		const rootName = node_path$1.basename(dir).toLowerCase();
		const generation = this.fsw.lifecycle.generation;
		let active = true;
		const matchesRoot = (relativePath) => {
			if (relativePath === null) return true;
			const candidate = node_path$1.isAbsolute(relativePath) ? node_path$1.resolve(relativePath) : node_path$1.resolve(parentPath, relativePath);
			return node_path$1.normalize(node_path$1.toNamespacedPath(node_path$1.dirname(candidate))).toLowerCase() === canonicalParent && node_path$1.basename(candidate).toLowerCase() === rootName;
		};
		const isActive = () => active && this.fsw.lifecycle.isActive(generation) && this.isHelperActive(wh, dir);
		const publish = (trigger) => {
			if (trigger.kind !== "native" || !matchesRoot(trigger.relativePath) || !isActive()) return;
			this.reconcileBackendTrigger(dir, false, trigger, async () => {
				let rootStats;
				try {
					rootStats = await (0, node_fs_promises.lstat)(dir);
				} catch (error) {
					if (isMissingError(error)) this.fsw.removePath(parentPath, node_path$1.basename(dir), true);
					else this.reportError(error);
					return;
				}
				if (!isActive()) return;
				if (!rootStats.isDirectory()) {
					this.fsw.removePath(parentPath, node_path$1.basename(dir), true);
					await this.addPathOnce(dir, false, wh, 0);
					return;
				}
				await this.readDirectory(dir, false, wh, void 0, dir, 0);
			}, isActive);
		};
		const subscription = setFsWatchListener(parentPath, node_path$1.resolve(parentPath), { persistent: this.fsw.options.persistent }, {
			publish,
			errHandler: this.reportError,
			rawEmitter: (event, relativePath, details) => {
				if (matchesRoot(relativePath)) this.fsw.emitRaw(event, relativePath, details);
			}
		}, this.fsw.lifecycle.abortController.signal);
		if (!subscription) return;
		return () => {
			if (!active) return;
			active = false;
			return subscription.close();
		};
	}
	async watchRecursiveDirectory(dir, initialAdd, depth, wh) {
		const fsw = this.fsw;
		const generation = fsw.lifecycle.generation;
		const rootKey = logicalPathKey(dir);
		const buffered = new ReplayBuffer(RECURSIVE_TRIGGER_BUFFER_LIMIT);
		const fallbackClosers = [];
		let phase = "scanning";
		let pendingFailure;
		let hasPendingFailure = false;
		let recovery;
		let subscription;
		const scopeActive = (path = dir) => fsw.lifecycle.isActive(generation) && fsw.isPathGenerationActive(path, wh.pathGeneration);
		const acceptsTrigger = (path = dir) => phase !== "recovering" && phase !== "closed" && scopeActive(path);
		const establishFallback = async (error) => {
			if (!scopeActive()) return;
			wh.recursiveRoot = void 0;
			wh.recursiveDisabled = true;
			let currentStats;
			try {
				currentStats = await (0, node_fs_promises.lstat)(dir);
			} catch (statError) {
				if (isMissingError(statError)) fsw.removePath(node_path$1.dirname(dir), node_path$1.basename(dir), true);
				else this.reportError(statError);
				this.reportError(error);
				return;
			}
			const closer = await this.handleDirectory(dir, currentStats, false, depth, void 0, wh);
			if (!scopeActive()) {
				if (closer) await closer();
				return;
			}
			if (closer) fallbackClosers.push(closer);
			await this.subscribeTrackedDirectories(dir, wh, depth);
			this.reportError(error);
		};
		const handleFailure = (error) => {
			if (!acceptsTrigger()) return;
			const initializing = phase !== "live";
			phase = "recovering";
			fsw.tree.recursiveRoots.delete(rootKey);
			pendingFailure = error;
			hasPendingFailure = true;
			if (!initializing) recovery = fsw.reconciliation.enqueue(dir, () => establishFallback(error), false);
		};
		const processTrigger = (trigger) => {
			if (!acceptsTrigger()) return;
			if (phase !== "live") {
				buffered.push(trigger);
				return;
			}
			const coalescePath = trigger.relativePath === null ? dir : resolveRecursiveCandidate(dir, trigger.relativePath) ?? dir;
			this.reconcileBackendTrigger(dir, true, trigger, () => acceptsTrigger() ? this.reconcileNativeTrigger(dir, wh, trigger) : void 0, () => acceptsTrigger(coalescePath));
		};
		const result = subscribeRecursiveNative(dir, fsw.options.persistent, {
			publish: processTrigger,
			failure: handleFailure,
			rawEmitter: (...args) => fsw.emitRaw(...args)
		}, fsw.lifecycle.abortController.signal);
		if (result.kind === "unsupported") return false;
		if (result.kind === "failed") throw result.error;
		subscription = result.subscription;
		fsw.tree.recursiveRoots.add(rootKey);
		wh.recursiveRoot = dir;
		const close = async () => {
			if (phase === "closed") return;
			phase = "closed";
			fsw.tree.recursiveRoots.delete(rootKey);
			buffered.clear();
			await (subscription === null || subscription === void 0 ? void 0 : subscription.close());
			if (recovery) await Promise.allSettled([recovery]);
			await Promise.allSettled(fallbackClosers.map((closer) => closer()));
		};
		try {
			await this.scanRecursiveTree(dir, initialAdd, wh, depth);
			if (!hasPendingFailure) {
				phase = "replaying";
				let index = 0;
				while (acceptsTrigger()) {
					if (buffered.overflowed) {
						buffered.clear();
						index = 0;
						const overflowTrigger = {
							kind: "native",
							resource: subscription.resource,
							rawEvent: EV.CHANGE,
							relativePath: null,
							sequence: Number.MAX_SAFE_INTEGER,
							observedAt: backendNow()
						};
						await this.reconcileBackendTrigger(dir, true, overflowTrigger, () => this.reconcileNativeTrigger(dir, wh, overflowTrigger), () => acceptsTrigger(), false);
						continue;
					}
					if (index >= buffered.entries.length) break;
					const trigger = buffered.entries[index++];
					if (trigger.rawEvent === "rename" && trigger.relativePath !== null) {
						const candidate = resolveRecursiveCandidate(dir, trigger.relativePath);
						if (candidate && candidate !== dir && fsw.tree.getDirectory(node_path$1.dirname(candidate)).has(node_path$1.basename(candidate))) fsw.tree.markInitialCreate(candidate);
					}
					await this.reconcileBackendTrigger(dir, true, trigger, () => this.reconcileNativeTrigger(dir, wh, trigger), () => acceptsTrigger(), false);
				}
				if (phase !== "recovering") phase = "live";
			}
			if (hasPendingFailure) {
				buffered.clear();
				await establishFallback(pendingFailure);
			}
			buffered.clear();
			fsw.tree.clearInitialCreates(dir);
		} catch (error) {
			await close();
			throw error;
		}
		if (!scopeActive()) {
			await close();
			return;
		}
		return close;
	}
	/**
	* A recursive root that falls back to per-directory handles already tracks
	* every subdirectory, so the fallback scan sees none of them as new. Give
	* each its own subscription; existing entries emit nothing.
	*/
	async subscribeTrackedDirectories(root, wh, baseDepth) {
		const fsw = this.fsw;
		const absoluteRoot = node_path$1.resolve(root);
		const needsSubscription = (path) => {
			var _fsw$tree$peekDirecto;
			const key = logicalPathKey(path);
			return this.isHelperActive(wh, path) && !fsw.lifecycle.closers.has(key) && !fsw.tree.symlinkPaths.has(key) && (((_fsw$tree$peekDirecto = fsw.tree.peekDirectory(node_path$1.dirname(path))) === null || _fsw$tree$peekDirecto === void 0 ? void 0 : _fsw$tree$peekDirecto.has(node_path$1.basename(path))) ?? false);
		};
		const directories = [...fsw.tree.watched.values()].filter((entry) => isStrictlyInside(absoluteRoot, entry.path)).map((entry) => node_path$1.join(root, node_path$1.relative(absoluteRoot, entry.path))).filter(needsSubscription).sort((left, right) => left.length - right.length);
		let next = 0;
		const subscribeNext = async () => {
			while (next < directories.length) {
				const directory = directories[next++];
				if (!needsSubscription(directory)) continue;
				await this.addPathOnce(directory, false, wh, baseDepth + this.candidateDepth(root, directory));
			}
		};
		const workers = Math.min(FALLBACK_SUBSCRIBE_CONCURRENCY, directories.length);
		await Promise.all(Array.from({ length: workers }, subscribeNext));
	}
	/**
	* Read directory to add / remove files from `@watched` list and re-read it on change.
	* @param dir fs path
	* @param stats
	* @param initialAdd
	* @param depth relative to user-supplied path
	* @param target child path targeted for watch
	* @param wh Common watch helpers for this path
	* @returns closer for the watcher instance.
	*/
	async handleDirectory(dir, stats, initialAdd, depth, target, wh) {
		if (!this.isHelperActive(wh, dir)) return;
		if (target) this.fsw.tree.getDirectory(dir);
		else {
			const parentDir = this.fsw.tree.getDirectory(node_path$1.dirname(dir));
			const tracked = parentDir.has(node_path$1.basename(dir));
			if (!(initialAdd && this.fsw.options.ignoreInitial) && !tracked) this.fsw.emitEvent(EV.ADD_DIR, dir, stats);
			parentDir.add(node_path$1.basename(dir));
			this.fsw.tree.getDirectory(dir);
			this.fsw.tree.recordObserved(dir, stats, tracked ? void 0 : "add", wh.observationTrigger, initialAdd && Boolean(wh.recursiveRoot), true);
		}
		let closer;
		const oDepth = this.fsw.options.depth;
		if (oDepth == null || depth <= oDepth) {
			if (this.fsw.options.backendCapabilities.recursive && depth === 0 && !target && !wh.recursiveRoot && !wh.recursiveDisabled) {
				const recursiveCloser = await this.watchRecursiveDirectory(dir, initialAdd, depth, wh);
				if (recursiveCloser !== false) return recursiveCloser;
			}
			if (wh.recursiveRoot) {
				if (!target) await this.scanRecursiveTree(dir, initialAdd, wh, depth);
				return;
			}
			const buffered = new ReplayBuffer(RECURSIVE_TRIGGER_BUFFER_LIMIT);
			const replayCreates = /* @__PURE__ */ new Set();
			let initializing = !target;
			let active = true;
			let rescanOnFirstCallback = isMacos && !target;
			const targetPath = target ? node_path$1.join(dir, target) : void 0;
			const rewatchTarget = () => {
				if (targetPath && active && this.isHelperActive(wh, targetPath)) this.fsw.rewatchMissingPath(targetPath);
			};
			const removeObserved = (dirPath) => {
				if (target) {
					if (this.fsw.tree.getDirectory(dirPath).has(target)) this.fsw.removePath(dirPath, target);
					rewatchTarget();
					return;
				}
				this.fsw.removePath(node_path$1.dirname(dirPath), node_path$1.basename(dirPath), true);
			};
			const observeDirectory = async (dirPath, currentStats, trigger) => {
				if (!active || !this.isHelperActive(wh, dirPath)) return;
				if (this.fsw.options.backendCapabilities.polling && !currentStats) {
					removeObserved(dirPath);
					return;
				}
				if (trigger.kind === "native") {
					let observedStats;
					try {
						const linkStats = await (0, node_fs_promises.lstat)(dirPath);
						observedStats = linkStats.isSymbolicLink() && this.fsw.options.followSymlinks ? await (0, node_fs_promises.stat)(dirPath) : linkStats;
					} catch (error) {
						if (isMissingError(error)) removeObserved(dirPath);
						else this.reportError(error);
						return;
					}
					if (!observedStats.isDirectory()) {
						removeObserved(dirPath);
						if (!target) await this.addPathOnce(dirPath, false, wh, depth);
						return;
					}
				}
				await this.readDirectory(dirPath, false, wh, target, dir, depth);
			};
			const reconcile = (candidate, currentStats, trigger) => {
				if (!active || !this.isHelperActive(wh, candidate)) return;
				if (initializing) {
					buffered.push({
						path: candidate,
						stats: currentStats,
						trigger
					});
					return;
				}
				if (trigger.kind === "native" && !target) {
					if (rescanOnFirstCallback) {
						rescanOnFirstCallback = false;
						return (async () => {
							await this.reconcileNativeTrigger(dir, wh, trigger, candidate, depth);
							await observeDirectory(dir, void 0, trigger);
						})();
					}
					return this.reconcileNativeTrigger(dir, wh, trigger, candidate, depth);
				}
				if (trigger.kind === "native" && target) {
					if (candidate === dir || (isWindows ? node_path$1.basename(candidate).toLowerCase() === target.toLowerCase() : node_path$1.basename(candidate) === target)) return this.reconcileNativeTrigger(dir, wh, trigger, targetPath, depth, { onRootMissing: rewatchTarget });
				}
				return observeDirectory(dir, currentStats, trigger);
			};
			const rootParentCloser = depth === 0 && !target ? this.watchRootParent(dir, wh) : void 0;
			closer = this.subscribePath(dir, reconcile, stats.isDirectory() ? stats : void 0, true, target ? node_path$1.join(dir, target) : dir);
			if (target && targetPath && closer) {
				const check = recoveryTrigger(node_path$1.resolve(dir));
				await this.fsw.reconciliation.enqueue(targetPath, async () => {
					if (this.fsw.tree.getDirectory(dir).has(target)) return;
					await reconcile(targetPath, void 0, check);
				}, targetPath);
			}
			if (!target) {
				await this.readDirectory(dir, initialAdd, wh, target, dir, depth);
				let index = 0;
				while (!this.fsw.closed) {
					if (buffered.overflow) {
						const overflow = buffered.overflow;
						buffered.clear();
						index = 0;
						await observeDirectory(dir, overflow.stats, overflow.trigger);
						continue;
					}
					if (index >= buffered.entries.length) break;
					const event = buffered.entries[index++];
					if (event.trigger.kind === "native" && event.trigger.rawEvent === "rename" && event.path !== dir && this.fsw.tree.getDirectory(node_path$1.dirname(event.path)).has(node_path$1.basename(event.path))) {
						this.fsw.tree.markInitialCreate(event.path);
						replayCreates.add(event.path);
					}
					await this.reconcileBackendTrigger(dir, true, event.trigger, () => {
						if (event.trigger.kind === "native" && !target) return this.reconcileNativeTrigger(dir, wh, event.trigger, event.path, depth);
						return observeDirectory(dir, event.stats, event.trigger);
					}, () => active && this.isHelperActive(wh, event.path), false);
				}
				buffered.clear();
				replayCreates.forEach((path) => this.fsw.tree.clearInitialCreate(path));
				initializing = false;
			}
			if (!this.isHelperActive(wh, dir)) {
				active = false;
				if (closer) await closer();
				if (rootParentCloser) await rootParentCloser();
				return;
			}
			if (closer || rootParentCloser) {
				const backendClosers = [closer, rootParentCloser].filter((candidate) => candidate !== void 0);
				closer = async () => {
					if (!active) return;
					active = false;
					buffered.clear();
					await Promise.allSettled(backendClosers.map((backendCloser) => backendCloser()));
				};
			}
		}
		return closer;
	}
	/**
	* Handle added file, directory, or glob pattern.
	* Delegates call to handleFile / handleDirectory after checks.
	* @param path to file or ir
	* @param initialAdd was the file added at watch instantiation?
	* @param priorWh depth relative to user-supplied path
	* @param depth Child path actually targeted for watch
	* @param target Child path actually targeted for watch
	*/
	async addRoot(path, initialAdd, pathGeneration, target) {
		let candidate = path;
		let childTarget = target;
		const generation = this.fsw.lifecycle.generation;
		while (this.fsw.lifecycle.isActive(generation)) {
			if (await this.addPathOnce(candidate, initialAdd, void 0, 0, childTarget, pathGeneration) === "complete") return;
			const parent = node_path$1.dirname(candidate);
			if (parent === candidate) return;
			childTarget = node_path$1.basename(candidate);
			candidate = parent;
		}
	}
	async addPathOnce(path, initialAdd, priorWh, depth, target, pathGeneration) {
		if (this.fsw.isIgnored(path) || this.fsw.closed) return "complete";
		const wh = priorWh ? priorWh.fork(path) : this.fsw.createHelper(path);
		if (!priorWh && pathGeneration !== void 0) wh.pathGeneration = pathGeneration;
		if (!this.isHelperActive(wh)) return "complete";
		try {
			const linkStats = await (0, node_fs_promises.lstat)(wh.watchPath);
			if (!this.isHelperActive(wh)) return "complete";
			if (this.fsw.isIgnored(wh.watchPath, linkStats)) return "complete";
			const follow = this.fsw.options.followSymlinks;
			const isSymbolicLink = linkStats.isSymbolicLink();
			const stats = isSymbolicLink && follow ? await (0, node_fs_promises.stat)(wh.watchPath) : linkStats;
			const followedTarget = isSymbolicLink && follow ? await (0, node_fs_promises.realpath)(path) : void 0;
			let closer;
			if (stats.isDirectory()) {
				const absPath = logicalPathKey(path);
				const ancestryPath = follow ? await (0, node_fs_promises.realpath)(path) : path;
				const targetPath = followedTarget ?? path;
				const targetKey = logicalPathKey(ancestryPath);
				if (!this.isHelperActive(wh)) return "complete";
				if (isSymbolicLink && wh.realpathAncestry.has(targetKey)) {
					this.fsw.tree.getDirectory(node_path$1.dirname(wh.watchPath)).add(node_path$1.basename(wh.watchPath));
					this.fsw.tree.getDirectory(wh.watchPath);
					this.fsw.tree.symlinkPaths.set(absPath, targetPath);
					this.fsw.tree.recordObserved(wh.watchPath, stats, "add", wh.observationTrigger, initialAdd && Boolean(wh.recursiveRoot));
					if (!(initialAdd && this.fsw.options.ignoreInitial)) this.fsw.emitEvent(EV.ADD_DIR, wh.watchPath, stats);
					return "complete";
				}
				wh.realpathAncestry.add(targetKey);
				if (wh.recursiveRoot && isSymbolicLink) wh.recursiveRoot = void 0;
				if (isSymbolicLink) wh.recursiveDisabled = true;
				closer = await this.handleDirectory(wh.watchPath, stats, initialAdd, depth, target, wh);
				if (!this.isHelperActive(wh)) {
					if (closer) await closer();
					return "complete";
				}
				if (target && !closer) return "watch-parent";
				if (isSymbolicLink) this.fsw.tree.symlinkPaths.set(absPath, targetPath);
			} else if (isSymbolicLink && !follow) {
				const linkTarget = await (0, node_fs_promises.readlink)(path);
				const retainsNativeFact = !this.fsw.options.backendCapabilities.polling && !wh.recursiveRoot && !priorWh;
				const fileCloser = this.handleFile(wh.watchPath, stats, initialAdd, !wh.recursiveRoot, wh.observationTrigger, initialAdd && Boolean(wh.recursiveRoot), retainsNativeFact);
				if (wh.recursiveRoot) {
					this.fsw.tree.symlinkPaths.set(logicalPathKey(path), linkTarget);
					return "complete";
				}
				const parent = node_path$1.dirname(wh.watchPath);
				const parentStats = await (0, node_fs_promises.stat)(parent);
				const parentHelper = this.fsw.createHelper(parent);
				parentHelper.pathGeneration = wh.pathGeneration;
				const parentCloser = await this.handleDirectory(parent, parentStats, initialAdd, depth, node_path$1.basename(wh.watchPath), parentHelper);
				const deletionCloser = this.watchSymlinkDeletion(wh.watchPath);
				if (!this.isHelperActive(wh)) {
					if (fileCloser) await fileCloser();
					if (parentCloser) await parentCloser();
					if (deletionCloser) deletionCloser();
					return "complete";
				}
				closer = async () => {
					await Promise.allSettled([
						fileCloser,
						parentCloser,
						deletionCloser
					].filter((candidate) => candidate !== void 0).map((backendCloser) => backendCloser()));
				};
				this.fsw.tree.symlinkPaths.set(logicalPathKey(path), linkTarget);
			} else {
				if (followedTarget) this.fsw.tree.symlinkPaths.set(logicalPathKey(path), followedTarget);
				const retainsNativeFact = !this.fsw.options.backendCapabilities.polling && !wh.recursiveRoot && !priorWh;
				const fileCloser = this.handleFile(wh.watchPath, stats, initialAdd, !wh.recursiveRoot, wh.observationTrigger, initialAdd && Boolean(wh.recursiveRoot), retainsNativeFact);
				const targetPath = followedTarget ?? (retainsNativeFact ? wh.watchPath : void 0);
				const targetCloser = targetPath ? this.subscribeMappedFile(wh.watchPath, targetPath, wh, depth, isMacos && stats.isFile()) : void 0;
				let parentCloser;
				if (retainsNativeFact && followedTarget) {
					const parent = node_path$1.dirname(wh.watchPath);
					const parentStats = await (0, node_fs_promises.stat)(parent);
					const parentHelper = this.fsw.createHelper(parent);
					parentHelper.pathGeneration = wh.pathGeneration;
					parentCloser = await this.handleDirectory(parent, parentStats, initialAdd, depth, node_path$1.basename(wh.watchPath), parentHelper);
				}
				const fileClosers = [
					fileCloser,
					targetCloser,
					parentCloser
				].filter((candidate) => candidate !== void 0);
				closer = fileClosers.length === 0 ? void 0 : async () => {
					await Promise.allSettled(fileClosers.map((fileCloser) => fileCloser()));
				};
			}
			if (!this.isHelperActive(wh)) {
				if (closer) await closer();
				return "complete";
			}
			if (closer) this.fsw.addPathCloser(target ? node_path$1.join(path, target) : path, closer);
			return "complete";
		} catch (error) {
			if (!this.isHelperActive(wh)) return "complete";
			this.fsw.handleError(error);
			return "watch-parent";
		}
	}
};
// ../../../node_modules/.pnpm/chokidar@6.0.0/node_modules/chokidar/index.js
/*! chokidar - MIT License (c) 2012 Paul Miller (paulmillr.com) */
var DOT_RE = /\..*\.(sw[px])$|~$|\.subl.*\.tmp/;
var WATCH_BACKENDS = /* @__PURE__ */ new Set([
	"auto",
	"native",
	"native-recursive",
	"polling"
]);
var DEF_AWF = Object.freeze({
	stabilityThreshold: 2e3,
	pollInterval: 100
});
function* ancestorKeys(path) {
	let current = node_path$1.resolve(path);
	for (let parent = node_path$1.dirname(current); parent !== current; parent = node_path$1.dirname(parent)) {
		yield logicalPathKey(parent);
		current = parent;
	}
}
function arrify(item) {
	return Array.isArray(item) ? item : [item];
}
function unifyPaths(paths_) {
	const paths = arrify(paths_).flat();
	if (!paths.every((p) => typeof p === "string")) throw new TypeError(`Non-string provided as watch path: ${paths}`);
	return paths.map(normalizePath);
}
function getAbsolutePath(path, cwd) {
	if (node_path$1.isAbsolute(path)) return path;
	return node_path$1.join(cwd, path);
}
function validatePositiveFinite(name, value) {
	if (!Number.isFinite(value) || value <= 0) throw new TypeError(`${name} must be a finite number greater than zero`);
}
function validateNonNegativeFinite(name, value) {
	if (!Number.isFinite(value) || value < 0) throw new TypeError(`${name} must be a finite non-negative number`);
}
function validateOptions(opts) {
	validatePositiveFinite("pollingInterval", opts.pollingInterval);
	validatePositiveFinite("pollingBinaryInterval", opts.pollingBinaryInterval);
	if (typeof opts.atomic === "number") validateNonNegativeFinite("atomic", opts.atomic);
	else if (typeof opts.atomic !== "boolean") throw new TypeError("atomic must be a boolean or finite non-negative number");
	if (opts.depth !== void 0 && (!Number.isSafeInteger(opts.depth) || opts.depth < 0)) throw new TypeError("depth must be a non-negative safe integer");
	if (opts.awaitWriteFinish) {
		validatePositiveFinite("awaitWriteFinish.pollInterval", opts.awaitWriteFinish.pollInterval);
		validateNonNegativeFinite("awaitWriteFinish.stabilityThreshold", opts.awaitWriteFinish.stabilityThreshold);
	}
}
/**
* Watches files & directories for changes. Emitted events:
* `add`, `addDir`, `change`, `unlink`, `unlinkDir`, `all`, `error`
*
*     new FSWatcher()
*       .add(directories)
*       .on('add', path => log('File', path, 'was added'))
*/
var FSWatcher = class extends node_events.EventEmitter {
	options;
	/** @internal */
	lifecycle;
	/** @internal */
	tree;
	/** @internal */
	reconciliation;
	/** @internal */
	events;
	/** @internal */
	scheduler;
	/** @internal */
	handler;
	/** @internal */
	readyEmitted;
	/** @internal */
	streams;
	get closed() {
		return this.lifecycle !== void 0 && this.lifecycle.state !== "OPEN";
	}
	#ignoredPaths;
	#pendingAdds;
	#pathMutation;
	#pathBarriers;
	#closePromise;
	#userIgnored;
	#realDirs;
	#roots;
	#rootAncestors;
	#unwatchIgnored;
	#readyPending;
	#readyScheduled;
	constructor(_opts = {}, scheduler = systemScheduler) {
		super();
		if (_opts.backend !== void 0 && !WATCH_BACKENDS.has(_opts.backend)) throw new TypeError("backend must be auto, native, native-recursive, or polling");
		this.#ignoredPaths = /* @__PURE__ */ new Set();
		this.streams = /* @__PURE__ */ new Set();
		this.#pendingAdds = /* @__PURE__ */ new Map();
		this.#pathMutation = 0;
		this.#pathBarriers = /* @__PURE__ */ new Map();
		this.#realDirs = /* @__PURE__ */ new Map();
		this.#roots = /* @__PURE__ */ new Set();
		this.#rootAncestors = /* @__PURE__ */ new Map();
		this.readyEmitted = false;
		this.#readyPending = false;
		this.#readyScheduled = false;
		this.scheduler = scheduler;
		const awf = _opts.awaitWriteFinish;
		const opts = {
			..._opts,
			persistent: _opts.persistent ?? true,
			ignoreInitial: _opts.ignoreInitial ?? false,
			ignorePermissionErrors: _opts.ignorePermissionErrors ?? false,
			pollingInterval: _opts.pollingInterval ?? _opts.interval ?? 100,
			pollingBinaryInterval: _opts.pollingBinaryInterval ?? _opts.binaryInterval ?? 300,
			interval: 100,
			binaryInterval: 300,
			followSymlinks: _opts.followSymlinks ?? true,
			backend: _opts.backend ?? "auto",
			usePolling: _opts.usePolling ?? false,
			depth: _opts.depth === Number.POSITIVE_INFINITY ? void 0 : _opts.depth,
			backendStrategy: "native-per-directory",
			backendCapabilities: void 0,
			atomic: _opts.atomic ?? true,
			ignored: Object.freeze(_opts.ignored ? arrify(_opts.ignored).map(cloneOwnedMatcher) : []),
			awaitWriteFinish: awf === true ? DEF_AWF : typeof awf === "object" ? Object.freeze({
				...DEF_AWF,
				...awf
			}) : false
		};
		if (_opts.usePolling === true || isIBMi) opts.backend = "polling";
		const envPoll = {}.CHOKIDAR_USEPOLLING;
		if (envPoll !== void 0) {
			const envLower = envPoll.toLowerCase();
			if (envLower === "false" || envLower === "0" ? false : envLower === "true" || envLower === "1" ? true : !!envLower) opts.backend = "polling";
			else if (opts.backend === "polling") opts.backend = "auto";
		}
		const envInterval = {}.CHOKIDAR_INTERVAL;
		if (envInterval !== void 0) opts.pollingInterval = Number(envInterval);
		opts.interval = opts.pollingInterval;
		opts.binaryInterval = opts.pollingBinaryInterval;
		opts.usePolling = opts.backend === "polling";
		opts.backendCapabilities = selectBackend(opts);
		opts.backendStrategy = opts.backendCapabilities.kind;
		if (_opts.atomic === void 0) opts.atomic = !opts.usePolling;
		validateOptions(opts);
		this.options = opts;
		this.lifecycle = new LifecycleScope(() => {
			if (this.#readyPending) this.queueReady();
		}, (error) => {
			if (!this.closed) this.handleError(error instanceof Error ? error : new Error(String(error)));
		});
		this.tree = new TreeState(() => !this.options.backendCapabilities.polling);
		this.reconciliation = new ReconciliationQueue(this.lifecycle);
		this.events = new EventPolicy({
			options: this.options,
			scheduler: this.scheduler,
			lifecycle: this.lifecycle,
			isClosed: () => this.closed,
			capturePathGeneration: () => this.capturePathGeneration(),
			isPathGenerationActive: (path, generation) => this.isPathGenerationActive(path, generation),
			isReady: () => this.readyEmitted,
			remove: (directory, item) => this.removePath(directory, item),
			handleError: (error) => this.handleError(error),
			publish: (event, args) => this.emitWithAll(event, args)
		});
		this.handler = new ObservationEngine(this);
		Object.freeze(opts);
	}
	addIgnoredPath(matcher) {
		matcher = this.ignoredMatcher(matcher);
		if (isMatcherObject(matcher)) {
			for (const ignored of this.#ignoredPaths) if (isMatcherObject(ignored) && ignored.path === matcher.path && ignored.recursive === matcher.recursive) return;
		}
		this.#ignoredPaths.add(matcher);
		this.#unwatchIgnored = void 0;
	}
	removeIgnoredPath(matcher) {
		matcher = this.ignoredMatcher(matcher);
		this.#ignoredPaths.delete(matcher);
		if (typeof matcher === "string") {
			for (const ignored of this.#ignoredPaths) if (isMatcherObject(ignored) && ignored.path === matcher) this.#ignoredPaths.delete(ignored);
		}
		this.#unwatchIgnored = void 0;
	}
	ignoredMatcher(matcher) {
		if (typeof matcher === "string") return logicalPathKey(matcher);
		if (isMatcherObject(matcher)) return {
			path: logicalPathKey(matcher.path),
			recursive: matcher.recursive
		};
		return matcher;
	}
	/** @internal */
	capturePathGeneration() {
		return this.#pathMutation;
	}
	invalidatePath(path) {
		this.#pathBarriers.set(logicalPathKey(path), ++this.#pathMutation);
	}
	/** @internal */
	isPathGenerationActive(path, generation) {
		if (this.lifecycle.state !== "OPEN") return false;
		if (this.#pathBarriers.size === 0) return true;
		const logicalKey = logicalPathKey(path);
		for (const [barrier, barrierGeneration] of this.#pathBarriers) {
			if (barrierGeneration <= generation) continue;
			if (isSameOrInside(barrier, logicalKey)) return false;
		}
		return true;
	}
	queueReady() {
		if (this.closed || this.readyEmitted) return;
		this.#readyPending = true;
		if (this.lifecycle.tasks.size > 0 || this.#readyScheduled) return;
		this.#readyScheduled = true;
		process.nextTick(() => {
			this.#readyScheduled = false;
			if (this.closed || this.readyEmitted || this.lifecycle.tasks.size > 0) return;
			this.#readyPending = false;
			this.readyEmitted = true;
			this.emit(EVENTS.READY);
		});
	}
	/**
	* Adds paths to be watched on an existing FSWatcher instance.
	* @param paths_ file or file list
	*/
	add(paths_) {
		if (this.closed) throw new Error("Cannot add paths after FSWatcher.close() has been called");
		const { cwd } = this.options;
		let paths = unifyPaths(paths_);
		if (cwd) paths = paths.map((path) => {
			return getAbsolutePath(path, cwd);
		});
		paths.forEach((path) => {
			this.removeIgnoredPath(path);
			this.addRootAncestors(path);
		});
		if (!this.readyEmitted) this.#readyPending = true;
		const addTask = Promise.all(paths.map(async (path) => {
			const key = logicalPathKey(path);
			if (this.lifecycle.closers.has(key) || this.#pendingAdds.has(key)) return;
			const pendingToken = Symbol(key);
			const pathGeneration = this.capturePathGeneration();
			this.#pendingAdds.set(key, pendingToken);
			try {
				await this.handler.addRoot(path, true, pathGeneration);
			} finally {
				if (this.#pendingAdds.get(key) === pendingToken) this.#pendingAdds.delete(key);
			}
		}));
		this.lifecycle.track(addTask);
		if (!this.readyEmitted) this.queueReady();
		return this;
	}
	/**
	* Close watchers or start ignoring events from specified paths.
	*/
	unwatch(paths_) {
		if (this.closed) return this;
		let paths = unifyPaths(paths_);
		const { cwd } = this.options;
		if (cwd) paths = paths.map((path) => getAbsolutePath(path, cwd));
		paths.forEach((path) => {
			const key = logicalPathKey(path);
			const isDirectory = this.tree.watched.has(key);
			this.invalidatePath(key);
			this.removeRootAncestors(key);
			this.#pendingAdds.delete(key);
			this.events.cancelPath(key);
			this.closePath(key, isDirectory);
			this.addIgnoredPath(key);
			if (isDirectory) this.addIgnoredPath({
				path: key,
				recursive: true
			});
			this.#unwatchIgnored = void 0;
		});
		return this;
	}
	/**
	* Close watchers and remove all listeners from watched paths.
	*/
	close() {
		if (this.#closePromise) return this.#closePromise;
		const closers = this.lifecycle.beginClose();
		this.removeAllListeners();
		this.events.close();
		this.#pendingAdds.clear();
		this.#roots.clear();
		this.#rootAncestors.clear();
		this.streams.forEach((stream) => stream.destroy());
		this.#userIgnored = void 0;
		this.#unwatchIgnored = void 0;
		this.readyEmitted = false;
		this.tree.dispose();
		this.#pathBarriers.clear();
		this.streams.clear();
		this.reconciliation.clear();
		this.#realDirs.clear();
		this.#closePromise = (async () => {
			const closerResults = await Promise.allSettled(closers);
			await this.lifecycle.drain();
			this.lifecycle.finishClose();
			const failed = closerResults.find((result) => result.status === "rejected");
			if (failed) throw failed.reason;
		})();
		return this.#closePromise;
	}
	/**
	* Expose list of watched paths. The result has a null prototype, so a
	* directory named `__proto__` is an ordinary own key.
	*/
	getWatched() {
		const watchList = Object.create(null);
		this.tree.watched.forEach((entry) => {
			const dir = entry.path;
			const index = (this.options.cwd ? node_path$1.relative(this.options.cwd, dir) : dir) || ".";
			watchList[index] = entry.getChildren().sort();
		});
		return watchList;
	}
	/** @internal */
	emitRaw(...args) {
		if (!this.closed) this.emit(EVENTS.RAW, ...args);
	}
	emitWithAll(event, args) {
		this.emit(event, ...args);
		if (event !== EVENTS.ERROR) this.emit(EVENTS.ALL, event, ...args);
	}
	/**
	* Normalize and emit events.
	* Calling emitEvent DOES NOT MEAN emit() would be called!
	* @param event Type of event
	* @param path File or directory path
	* @param stats arguments to be passed with event
	* @internal
	*/
	async emitEvent(event, path, stats) {
		if (this.closed) return;
		await this.events.emit(event, path, stats);
	}
	/**
	* Common handler for backend and reconciliation failures.
	* @internal
	*/
	handleError(error) {
		if (this.closed) return;
		const normalized = error instanceof Error ? error : new Error(String(error));
		if (!isMissingError(normalized) && (!this.options.ignorePermissionErrors || !isPermissionError(normalized))) this.emit(EVENTS.ERROR, normalized);
	}
	/**
	* Determines whether user has asked to ignore this path.
	* @internal
	*/
	isIgnored(path, stats) {
		if (this.options.atomic && DOT_RE.test(path)) return true;
		if (!this.#userIgnored) {
			const { cwd } = this.options;
			const ignored = (this.options.ignored || []).map((matcher) => normalizeMatcher(matcher, cwd));
			const direct = compileMatchers(ignored);
			const pathMatchers = ignored.filter((matcher) => typeof matcher === "string" || isMatcherObject(matcher));
			const canonical = compileMatchers(pathMatchers);
			this.#userIgnored = (candidate, candidateStats) => {
				if (direct(candidate, candidateStats)) return true;
				if (isWindows || pathMatchers.length === 0) return false;
				const absoluteCandidate = node_path$1.resolve(candidate);
				let realPath;
				if (candidateStats === null || candidateStats === void 0 ? void 0 : candidateStats.isDirectory()) realPath = this.realDirectory(absoluteCandidate);
				else {
					const realDir = this.realDirectory(node_path$1.dirname(absoluteCandidate));
					if (realDir !== void 0) realPath = node_path$1.join(realDir, node_path$1.basename(absoluteCandidate));
				}
				return realPath !== void 0 && realPath !== absoluteCandidate && canonical(realPath, candidateStats);
			};
		}
		if (this.#userIgnored(path, stats) && !this.isRootAncestor(path, stats)) return true;
		if (this.#ignoredPaths.size === 0) return false;
		if (!this.#unwatchIgnored) this.#unwatchIgnored = compileMatchers([...this.#ignoredPaths]);
		return this.#unwatchIgnored(logicalPathKey(path), stats);
	}
	isRootAncestor(path, stats) {
		if (stats === null || stats === void 0 ? void 0 : stats.isFile()) return false;
		return this.#rootAncestors.has(logicalPathKey(path));
	}
	/** Records every directory above a requested root; refcounted across roots. */
	addRootAncestors(path) {
		const key = logicalPathKey(path);
		if (this.#roots.has(key)) return;
		this.#roots.add(key);
		for (const ancestor of ancestorKeys(path)) this.#rootAncestors.set(ancestor, (this.#rootAncestors.get(ancestor) ?? 0) + 1);
	}
	removeRootAncestors(path) {
		if (!this.#roots.delete(logicalPathKey(path))) return;
		for (const ancestor of ancestorKeys(path)) {
			const count = (this.#rootAncestors.get(ancestor) ?? 1) - 1;
			if (count > 0) this.#rootAncestors.set(ancestor, count);
			else this.#rootAncestors.delete(ancestor);
		}
	}
	realDirectory(directory) {
		const key = logicalPathKey(directory);
		if (this.#realDirs.has(key)) return this.#realDirs.get(key);
		let realPath;
		try {
			realPath = node_fs.realpathSync.native(directory);
		} catch {}
		this.#realDirs.set(key, realPath);
		return realPath;
	}
	/** @internal */
	isUnwatched(path) {
		if (this.#ignoredPaths.size === 0) return false;
		if (!this.#unwatchIgnored) this.#unwatchIgnored = compileMatchers([...this.#ignoredPaths]);
		return this.#unwatchIgnored(logicalPathKey(path));
	}
	/**
	* Provides a set of common helpers and properties relating to symlink handling.
	* @param path file or directory pattern being watched
	* @internal
	*/
	createHelper(path) {
		return new WatchHelper(path, this.options.followSymlinks, {
			capturePathGeneration: () => this.capturePathGeneration(),
			isntIgnored: (candidate, stats) => !this.isIgnored(candidate, stats)
		});
	}
	removeTreeItem(directory, item) {
		const entry = this.tree.peekDirectory(directory);
		if (!(entry === null || entry === void 0 ? void 0 : entry.remove(item))) return;
		const path = entry.path;
		const generation = this.lifecycle.generation;
		this.lifecycle.track((async () => {
			try {
				await (0, node_fs_promises.readdir)(path);
			} catch (error) {
				if (isMissingError(error) && this.lifecycle.isActive(generation)) this.removePath(node_path$1.dirname(path), node_path$1.basename(path));
			}
		})());
	}
	/**
	* Handles emitting unlink events for
	* files and directories, and via recursion, for
	* files and directories within directories that are unlinked
	* @param directory within which the following item is located
	* @param item      base path of item/directory
	* @internal
	*/
	removePath(directory, item, isDirectory) {
		var _this$tree$peekDirect, _this$tree$peekDirect2;
		const path = node_path$1.join(directory, item);
		const logicalKey = logicalPathKey(path);
		isDirectory = isDirectory != null ? isDirectory : this.tree.watched.has(logicalKey);
		const nestedDirectoryChildren = ((_this$tree$peekDirect = this.tree.peekDirectory(path)) === null || _this$tree$peekDirect === void 0 ? void 0 : _this$tree$peekDirect.getChildren()) ?? [];
		for (const nested of nestedDirectoryChildren) this.removePath(path, nested);
		const wasTracked = ((_this$tree$peekDirect2 = this.tree.peekDirectory(directory)) === null || _this$tree$peekDirect2 === void 0 ? void 0 : _this$tree$peekDirect2.has(item)) ?? false;
		const hadClosers = this.lifecycle.closers.has(logicalKey);
		this.removeTreeItem(directory, item);
		if (this.tree.symlinkPaths.has(logicalKey)) this.tree.symlinkPaths.delete(logicalKey);
		const pendingWrite = this.events.pendingWrites.get(logicalKey);
		let suppressEvent = false;
		if (this.options.awaitWriteFinish && pendingWrite) suppressEvent = pendingWrite.cancelWait() === EVENTS.ADD;
		this.tree.watched.delete(logicalKey);
		this.tree.observed.delete(logicalKey);
		const eventName = isDirectory ? EVENTS.UNLINK_DIR : EVENTS.UNLINK;
		if (wasTracked && !suppressEvent && !this.isIgnored(path)) this.emitEvent(eventName, path);
		this.closePath(path);
		if ((wasTracked || hadClosers) && this.#roots.has(logicalKey)) this.rewatchMissingPath(path);
	}
	/**
	* Replaces every watch keyed at `path` with a wait from its nearest existing
	* ancestor, so the path is reported again when it reappears.
	* @internal
	*/
	rewatchMissingPath(path) {
		if (this.closed || this.isUnwatched(path)) return;
		this.closePath(path);
		this.lifecycle.track(this.handler.addRoot(path, false, this.capturePathGeneration()));
	}
	/**
	* Closes all watchers for a path
	* @internal
	*/
	closePath(path, recursive = false) {
		const logicalKey = logicalPathKey(path);
		const contains = (candidate) => {
			if (candidate === logicalKey) return true;
			if (!recursive) return false;
			return isStrictlyInside(logicalKey, candidate);
		};
		[...this.lifecycle.closers.keys()].filter(contains).forEach((key) => this.closeFile(key));
		if (this.#realDirs.delete(logicalKey) || recursive) {
			const prefix = logicalKey.endsWith("/") ? logicalKey : `${logicalKey}/`;
			for (const key of this.#realDirs.keys()) if (key.startsWith(prefix)) this.#realDirs.delete(key);
		}
		if (recursive) {
			for (const [key, entry] of this.tree.watched) {
				if (!contains(key)) continue;
				entry.dispose();
				this.tree.watched.delete(key);
			}
			for (const key of this.tree.observed.keys()) if (contains(key)) this.tree.observed.delete(key);
			for (const key of this.tree.symlinkPaths.keys()) if (contains(key)) this.tree.symlinkPaths.delete(key);
			this.events.cancelWhere(contains);
			this.reconciliation.forgetPending((scope, candidate) => contains(scope) || contains(candidate));
			for (const key of this.#pendingAdds.keys()) if (contains(key)) this.#pendingAdds.delete(key);
		}
		const dir = node_path$1.dirname(logicalKey);
		this.removeTreeItem(dir, node_path$1.basename(logicalKey));
	}
	/**
	* Closes only file-specific watchers
	*/
	closeFile(path) {
		const key = logicalPathKey(path);
		const closers = this.lifecycle.takeClosers(key);
		if (closers.length === 0) return;
		closers.forEach((closer) => {
			try {
				const result = closer();
				if (result instanceof Promise) this.lifecycle.track(result);
			} catch (error) {
				this.lifecycle.track(Promise.reject(error));
			}
		});
	}
	/** @internal */
	addPathCloser(path, closer) {
		if (!closer) return;
		if (this.closed || this.isUnwatched(path)) {
			try {
				const result = closer();
				if (result instanceof Promise) this.lifecycle.track(result);
			} catch (error) {
				this.lifecycle.track(Promise.reject(error));
			}
			return;
		}
		const key = logicalPathKey(path);
		this.lifecycle.addCloser(key, closer);
	}
	/** @internal */
	createScanStream(root, opts) {
		if (this.closed) return;
		const stream = readdirp(root, {
			type: EVENTS.ALL,
			alwaysStat: true,
			lstat: true,
			depth: 0,
			...opts
		});
		this.streams.add(stream);
		const finalize = () => this.streams.delete(stream);
		stream.once("close", finalize);
		stream.once("end", finalize);
		stream.once(EVENTS.ERROR, finalize);
		return stream;
	}
};
/**
* Instantiates watcher with paths to be tracked.
* @param paths file / directory paths
* @param options opts, such as `atomic`, `awaitWriteFinish`, `ignored`, and others
* @returns an instance of FSWatcher for chaining.
* @example
* const watcher = watch('.').on('all', (event, path) => { console.log(event, path); });
* watch('.', { atomic: true, awaitWriteFinish: true, ignored: (f, stats) => stats?.isFile() && !f.endsWith('.js') })
*/
function watch(paths, options = {}) {
	const watcher = new FSWatcher(options);
	watcher.add(paths);
	return watcher;
}
var chokidar_default = {
	watch,
	FSWatcher
};
// ../nodejs/watcher.ts
var watchMusicDir = (dir, callback, onReady, onError, options = {}) => {
	const watcher = chokidar_default.watch(dir, {
		ignored: (filePath, stats) => {
			if (stats && !stats.isDirectory() && !require_char.isMusicFile(filePath, true)) return true;
			return false;
		},
		persistent: options.persistent ?? true,
		ignoreInitial: false,
		depth: options.recursive ? 5 : 0,
		...options.usePolling ? {
			usePolling: true,
			interval: options.usePolling.interval ?? 1e3,
			binaryInterval: options.usePolling.binaryInterval ?? 2e3
		} : { usePolling: false },
		awaitWriteFinish: {
			stabilityThreshold: 2e3,
			pollInterval: 200
		},
		ignorePermissionErrors: options.ignorePermissionErrors ?? false,
		atomic: 300
	});
	watcher.on("all", (event, path, stats) => {
		callback(event, path, stats === null || stats === void 0 ? void 0 : stats.ctimeMs, stats === null || stats === void 0 ? void 0 : stats.mtimeMs, stats === null || stats === void 0 ? void 0 : stats.size);
	});
	watcher.on("ready", () => {
		onReady();
	});
	watcher.on("error", (error) => {
		console.error("Watcher error:", error);
		onError(error instanceof Error ? error.message : String(error));
	});
	return async () => {
		await watcher.close();
	};
};
// ../app/modules/worker/utilService/list.ts
var list_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	createMusicDirWatcher: () => createMusicDirWatcher,
	removeMusicDirWatcher: () => removeMusicDirWatcher
});
var watchers = /* @__PURE__ */ new Map();
var createMusicDirWatcher = (dir, onFile, onReady, onError, options = {}) => {
	const id = require_nodejs.generateId();
	watchers.set(id, watchMusicDir(dir, onFile, onReady, onError, {
		...options,
		usePolling: options.usePolling ? {
			interval: 1e3,
			binaryInterval: 2e3
		} : void 0,
		ignorePermissionErrors: options.ignorePermissionErrors
	}));
	return id;
};
var removeMusicDirWatcher = async (id) => {
	const unwatch = watchers.get(id);
	if (!unwatch) return;
	await unwatch();
	watchers.delete(id);
};
// ../app/modules/worker/utilService/shared/music.ts
var removeFile = require_nodejs.removeFile;
var removeMusicFile = async (path) => {
	if (!path) return;
	try {
		await removeFile(path);
	} catch (err) {
		console.error(`Remove file error: ${path}`, err);
		await require_nodejs.sleep(500);
		try {
			await removeFile(path);
		} catch (err) {
			console.error(`Remove file error retry failed: ${path}`, err);
		}
	}
};
/**
* 创建本地音乐信息对象
* @param path 文件路径
* @param parseMetadata 是否解析元数据
* @returns
*/
var createLocalMusicInfo = async (path, deviceId, parseMetadata) => {
	let result = await require_char.buildFileMetadata(path, parseMetadata);
	if (!result) return null;
	const { unparsed, name, singer, interval, albumName, sizeStr, ext, bitrateLabel, year, trackNo, discNo } = result;
	const now = Date.now();
	return {
		id: path,
		name,
		singer,
		isLocal: true,
		interval,
		meta: {
			deviceId,
			musicId: path,
			unparsed,
			albumName,
			filePath: path,
			picUrl: "",
			ext,
			bitrateLabel,
			sizeStr,
			year,
			trackNo,
			discNo,
			createTime: now,
			updateTime: now,
			posTime: now
		}
	};
};
var parseLocalMusicInfoMetadata = async (path) => {
	let result = await require_char.buildFileMetadata(path, true);
	if (!result) return null;
	const { name, singer, interval, albumName, sizeStr, ext, bitrateLabel, year, trackNo, discNo } = result;
	return {
		name,
		singer,
		interval,
		meta: {
			unparsed: false,
			albumName,
			ext,
			bitrateLabel,
			sizeStr,
			year,
			trackNo,
			discNo,
			updateTime: Date.now()
		}
	};
};
var tryPicExt = require_nodejs.PIC_FILE_TYPES.map((t) => `.${t}`);
/**
* 获取歌曲文件封面图片
* @param path 路径
*/
var getLocalMusicFilePic = async (path) => {
	const filePath = new RegExp(`\\${require_nodejs.extnameRaw(path)}$`);
	for await (const ext of tryPicExt) {
		const picPath = path.replace(filePath, ext);
		if (await require_nodejs.checkFile(picPath)) return picPath;
	}
	const pic = await require_char.getFilePic(path);
	if (pic) return pic;
	let coverPath = require_nodejs.joinPath(require_nodejs.dirname(path), "cover");
	for await (const ext of tryPicExt) {
		const picPath = coverPath + ext;
		if (await require_nodejs.checkFile(picPath)) return picPath;
	}
	coverPath = require_nodejs.joinPath(require_nodejs.dirname(path), "Cover");
	for await (const ext of tryPicExt) {
		const picPath = coverPath + ext;
		if (await require_nodejs.checkFile(picPath)) return picPath;
	}
	return null;
};
/**
* 解析歌词文件，分离可能存在的翻译、罗马音歌词
* @param lrc 歌词内容
* @returns
*/
/**
* 获取歌曲文件歌词
* @param path 路径
*/
var getLocalMusicFileLyric = async (path) => {
	const lrcPath = path.replace(new RegExp(`\\${require_nodejs.extnameRaw(path)}$`), ".lrc");
	const stats = await require_nodejs.getFileStats(lrcPath);
	if (stats && stats.size < 0xa00000) {
		const lrcBuf = await require_nodejs.readFile(lrcPath);
		const lrc = await require_char.decodeString(lrcBuf);
		if (lrc && !require_nodejs.isLikelyGarbage(lrc)) return lrc;
	}
	return require_char.getFileLyric(path);
};
// ../app/modules/worker/utilService/scanMusics.ts
/**
* scans a directory for music files.
* @param dirs - The directory to scan for music files
* @param onFiles - A callback function that is called with the array of file paths
* @param onEnd - A callback function that is called when the scan is complete
* returns a function that can be called to cancel the scan
*/
var _scanFolderMusics = (dirs, onFiles, onEnd) => {
	let isCancelled = false;
	const scannedPaths = /* @__PURE__ */ new Set();
	const shouldSkipPath = (directory) => {
		const normalizedDir = node_path$1.default.resolve(directory);
		if (scannedPaths.has(normalizedDir)) return true;
		scannedPaths.add(normalizedDir);
		return false;
	};
	const scanBFS = async (dir) => {
		const directoryQueue = [dir];
		while (directoryQueue.length) {
			if (isCancelled) return;
			const directory = directoryQueue.shift();
			if (shouldSkipPath(directory)) continue;
			try {
				const names = await node_fs.default.promises.readdir(directory);
				const musicFilesInCurrentDir = [];
				for (const name of names) {
					if (isCancelled) return;
					const fullPath = node_path$1.default.join(directory, name);
					try {
						if ((await node_fs.default.promises.stat(fullPath)).isDirectory()) directoryQueue.push(fullPath);
						else if (require_char.isMusicFile(name, true)) musicFilesInCurrentDir.push(fullPath);
					} catch (err) {
						console.error(`Error accessing ${fullPath}:`, err);
					}
				}
				if (musicFilesInCurrentDir.length > 0) await onFiles(musicFilesInCurrentDir);
			} catch (err) {
				console.error(`Error scanning directory ${directory}:`, err);
			}
		}
	};
	setImmediate(async () => {
		try {
			for (const dir of dirs) await scanBFS(dir);
		} catch (err) {
			console.error("Error during scanning:", err);
			throw err;
		} finally {
			onEnd(isCancelled);
		}
	});
	return () => {
		isCancelled = true;
	};
};
var scanTasks = /* @__PURE__ */ new Map();
/**
* scans a directory for music files.
* @param dirs - The directory to scan for music files
* @param onFiles - A callback function that is called with the array of file paths
* @param onEnd - A callback function that is called when the scan is complete
* returns a function that can be called to cancel the scan
*/
var scanFolderMusics = (dirs, onFiles, onEnd) => {
	const id = require_nodejs.generateId();
	scanTasks.set(id, _scanFolderMusics(dirs, onFiles, (canceled) => {
		scanTasks.delete(id);
		onEnd(canceled);
	}));
	return id;
};
var stopFolderMusicsScan = async (id) => {
	const stop = scanTasks.get(id);
	if (!stop) return;
	stop();
	scanTasks.delete(id);
};
// ../app/modules/worker/utilService/music.ts
var music_exports = /* @__PURE__ */ require_rolldown_runtime.__exportAll({
	createLocalMusicInfos: () => createLocalMusicInfos,
	getMusicFileLyric: () => getMusicFileLyric,
	getMusicFilePic: () => getMusicFilePic,
	getStrmFileUrl: () => require_char.getStrmFileUrl,
	lyricS2T: () => lyricS2T,
	parseLocalMusicInfoMetadata: () => parseLocalMusicInfoMetadata,
	parseLocalMusicInfosMetadata: () => parseLocalMusicInfosMetadata,
	removeMusicFiles: () => removeMusicFiles,
	scanFolderMusics: () => scanFolderMusics,
	stopFolderMusicsScan: () => stopFolderMusicsScan
});
var getMusicFilePic = async (filePath) => {
	const picture = await getLocalMusicFilePic(filePath);
	if (!picture) return "";
	if (typeof picture == "string") return picture;
	const [type, ext] = picture.format.split("/");
	if (type != "image") return "";
	return {
		format: ext,
		data: picture.data
	};
};
var getMusicFileLyric = async (filePath) => {
	const lyric = await getLocalMusicFileLyric(filePath);
	if (!lyric || !require_nodejs.isValidLyric(lyric) && !/(?:^|\n)\[awlrc:\w+/.test(lyric)) return null;
	return require_char.parseLyrics(lyric);
};
/**
* 创建本地列表音乐信息
* @param filePaths 文件路径
* @param parseMetadata 是否解析元数据
*/
var createLocalMusicInfos = async (filePaths, deviceId, parseMetadata) => {
	const list = [];
	for await (const path of filePaths) {
		const musicInfo = await createLocalMusicInfo(path, deviceId, parseMetadata);
		if (!musicInfo) continue;
		list.push(musicInfo);
	}
	return list;
};
var parseLocalMusicInfosMetadata = async (msuicInfos) => {
	const list = [];
	for await (const info of msuicInfos) {
		const metaInfo = await parseLocalMusicInfoMetadata(info.meta.filePath);
		if (!metaInfo) continue;
		const { meta, ...base } = metaInfo;
		list.push({
			...info,
			...base,
			meta: {
				...info.meta,
				...meta
			}
		});
	}
	return list;
};
var removeMusicFiles = async (paths) => {
	for (const path of paths) await removeMusicFile(path);
};
var lyricS2T = async (lyricInfo) => {
	lyricInfo.lyric &&= langS2T(lyricInfo.lyric);
	lyricInfo.tlyric &&= langS2T(lyricInfo.tlyric);
	lyricInfo.rlyric &&= langS2T(lyricInfo.rlyric);
	lyricInfo.awlyric &&= langS2T(lyricInfo.awlyric);
	if (lyricInfo.rawlrcInfo) {
		lyricInfo.rawlrcInfo.lyric &&= langS2T(lyricInfo.rawlrcInfo.lyric);
		lyricInfo.rawlrcInfo.tlyric &&= langS2T(lyricInfo.rawlrcInfo.tlyric);
		lyricInfo.rawlrcInfo.rlyric &&= langS2T(lyricInfo.rawlrcInfo.rlyric);
		lyricInfo.rawlrcInfo.awlyric &&= langS2T(lyricInfo.rawlrcInfo.awlyric);
	}
	return lyricInfo;
};
// ../app/modules/worker/utilService/index.ts
require_worker.exposeWorker({
	...common_exports,
	...music_exports,
	...list_exports
}).then(({ remote }) => {
	remote.logger;
	remote.getSettings;
	remote.inited();
});

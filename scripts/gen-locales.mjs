// Generates src/locales/*.json for all 31 languages in src/i18n/languages.ts.
// Each pack is a flat array in the order of KEYS below. Machine-assisted
// translations: community corrections via PRs are very welcome (see
// CONTRIBUTING.md). Regenerate: node scripts/gen-locales.mjs
import { mkdirSync, writeFileSync } from "node:fs";

// key order per pack array:
const KEYS = [
  "home.tagline", // 0
  "common.back", // 1
  "common.newGame", // 2
  "common.undo", // 3
  "common.score", // 4
  "common.best", // 5
  "common.soon", // 6
  "common.gameOver", // 7
  "common.tryAgain", // 8
  "common.keepPlaying", // 9
  "common.settings", // 10
  "common.theme", // 11
  "common.language", // 12
  "common.textSize", // 13
  "common.motion", // 14
  "common.sound", // 15
  "common.haptics", // 16
  "common.on", // 17
  "common.off", // 18
  "motion.system", // 19
  "motion.full", // 20
  "motion.low", // 21
  "theme.system", // 22
  "theme.light", // 23
  "theme.dark", // 24
  "game.2048.tagline", // 25
  "game.sudoku.tagline", // 26
  "game.minesweeper", // 27
  "game.minesweeper.card", // 28
  "game.minesweeper.tagline", // 29
  "game.chess", // 30
  "game.chess.card", // 31
  "game.chess.tagline", // 32
  "game.2048.win", // 33
  "game.2048.over", // 34
  "tab.play", // 35
  "tab.stats", // 36
  "tab.settings", // 37
  "stats.plays", // 38
  "stats.best", // 39
  "stats.wins", // 40
  "stats.empty", // 41
  "welcome.offline", // 42
  "welcome.noAccount", // 43
  "welcome.noData", // 44
  "welcome.openSource", // 45
  "welcome.start", // 46
  "about.title", // 47
  "about.license", // 48
  "about.thirdParty", // 49
  "about.support", // 50
  "about.supportNote", // 51
  "about.source", // 52
  "about.privacy", // 53
  "about.crashes", // 54
  "about.crashesShow", // 55 (plural base)
  "about.crashesClear", // 56
  "about.noAds", // 57
  "about.noAccount", // 58
  "about.noTracking", // 59
  "about.offline", // 60
];

// extra plural forms for languages with rich plural rules
const PLURALS = {
  en: {
    _one: "{{count}} entry",
    _other: "{{count}} entries",
  },
  ru: {
    _one: "{{count}} запись",
    _few: "{{count}} записи",
    _many: "{{count}} записей",
  },
  uk: {
    _one: "{{count}} запис",
    _few: "{{count}} записи",
    _many: "{{count}} записів",
  },
  pl: {
    _one: "{{count}} wpis",
    _few: "{{count}} wpisy",
    _many: "{{count}} wpisów",
  },
};

const PACKS = {
  en: [
    "classic board & mind games", "Back", "New game", "Undo", "Score", "Best",
    "Soon", "Game over", "Try again", "Keep playing", "Settings", "Theme",
    "Language", "Text", "Motion", "Sound", "Haptics", "On", "Off", "System",
    "Full", "Low", "System", "Light", "Dark", "slide, merge, reach",
    "9x9 logic", "Minesweeper", "Mines", "tap, flag, reveal", "Chess", "Chess",
    "offline AI", "{{value}} reached!", "No moves left", "Play", "Stats",
    "Settings", "Games", "Best", "Wins", "No data yet — play your first game!",
    "No internet needed — one download, always with you",
    "No account, no sign-up", "Your data is never collected",
    "Open source (MIT)", "Start playing", "About", "License",
    "Third-party licenses", "Support",
    "boredom is free and ad-free — support it if you like:", "Source code",
    "Privacy policy", "Issue log", "{{count}} entries", "Clear log", "No ads",
    "No account", "No tracking", "Fully offline",
  ],
  tr: [
    "klasik zekâ ve tahta oyunları", "Geri", "Yeni oyun", "Geri al", "Puan",
    "Rekor", "Yakında", "Oyun bitti", "Tekrar dene", "Oynamaya devam et",
    "Ayarlar", "Tema", "Dil", "Yazı", "Hareket", "Ses", "Titreşim", "Açık",
    "Kapalı", "Sistem", "Tam", "Az", "Sistem", "Açık", "Koyu",
    "kaydır, birleştir, ulaştır", "9x9 mantık", "Mayın Tarlası", "Mayın",
    "bas, işaretle, aç", "Satranç", "Satranç", "çevrimdışı yapay zekâ",
    "{{value}} yapıldı!", "Hamle kalmadı", "Oyna", "İstatistik", "Ayarlar",
    "Oyun", "Rekor", "Zafer", "Henüz veri yok — ilk oyununu oyna!",
    "İnternet gerekmez — tek indirme, her zaman yanında",
    "Hesap yok, üyelik yok", "Hiçbir veriniz toplanmaz", "Açık kaynak (MIT)",
    "Başla", "Hakkında", "Lisans", "Üçüncü taraf lisanslar", "Destek ol",
    "boredom ücretsiz ve reklamsız — istersen destekle:", "Kaynak kodu",
    "Gizlilik politikası", "Sorun günlüğü", "{{count}} kayıt",
    "Günlüğü temizle", "Reklam yok", "Hesap yok", "İzleme yok",
    "Tamamen çevrimdışı",
  ],
  es: [
    "juegos clásicos de mesa y lógica", "Atrás", "Partida nueva", "Deshacer",
    "Puntos", "Récord", "Pronto", "Fin de la partida", "Intentar de nuevo",
    "Seguir jugando", "Ajustes", "Tema", "Idioma", "Texto", "Animación",
    "Sonido", "Vibración", "Sí", "No", "Sistema", "Completa", "Baja",
    "Sistema", "Claro", "Oscuro", "desliza, fusiona, llega", "lógica 9x9",
    "Buscaminas", "Minas", "toca, marca, descubre", "Ajedrez", "Ajedrez",
    "IA sin conexión", "¡{{value}} alcanzado!", "Sin movimientos", "Jugar",
    "Estadísticas", "Ajustes", "Partidas", "Récord", "Victorias",
    "Aún no hay datos — ¡juega tu primera partida!",
    "Sin internet — una descarga, siempre contigo",
    "Sin cuentas ni registros", "Tus datos nunca se recogen",
    "Código abierto (MIT)", "Empezar", "Acerca de", "Licencia",
    "Licencias de terceros", "Colaborar",
    "boredom es gratis y sin anuncios — si quieres, apóyalo:",
    "Código fuente", "Política de privacidad", "Registro de errores",
    "{{count}} entradas", "Borrar registro", "Sin anuncios", "Sin cuentas",
    "Sin rastreo", "100% sin conexión",
  ],
  de: [
    "klassische Brett- & Denkspiele", "Zurück", "Neues Spiel", "Rückgängig",
    "Punkte", "Rekord", "Bald", "Spiel vorbei", "Nochmal versuchen",
    "Weiterspielen", "Einstellungen", "Design", "Sprache", "Schrift",
    "Animationen", "Ton", "Vibration", "An", "Aus", "System", "Voll",
    "Reduziert", "System", "Hell", "Dunkel",
    "schieben, fusionieren, erreichen", "9x9-Logik", "Minensweeper", "Minen",
    "tippen, markieren, öffnen", "Schach", "Schach", "KI offline",
    "{{value}} erreicht!", "Keine Züge mehr", "Spiel", "Statistik",
    "Einstellungen", "Spiele", "Rekord", "Siege",
    "Noch keine Daten — spiele deine erste Partie!",
    "Ohne Internet — ein Download, immer dabei",
    "Kein Konto, keine Anmeldung", "Deine Daten werden nie erfasst",
    "Open Source (MIT)", "Los geht's", "Über", "Lizenz",
    "Drittanbieter-Lizenzen", "Unterstützen",
    "boredom ist kostenlos und werbefrei — unterstütze es, wenn du magst:",
    "Quellcode", "Datenschutz", "Fehlerprotokoll", "{{count}} Einträge",
    "Protokoll löschen", "Keine Werbung", "Kein Konto", "Kein Tracking",
    "Völlig offline",
  ],
  "pt-BR": [
    "jogos clássicos de tabuleiro e raciocínio", "Voltar", "Novo jogo",
    "Desfazer", "Pontos", "Recorde", "Em breve", "Fim de jogo",
    "Tentar de novo", "Continuar jogando", "Configurações", "Tema", "Idioma",
    "Texto", "Animações", "Som", "Vibração", "Sim", "Não", "Sistema",
    "Cheia", "Suave", "Sistema", "Claro", "Escuro", "deslize, junte, chegue",
    "lógica 9x9", "Campo Minado", "Minas", "toque, marque, revele", "Xadrez",
    "Xadrez", "IA offline", "{{value}} alcançado!", "Sem jogadas", "Jogar",
    "Estatísticas", "Config.", "Partidas", "Recorde", "Vitórias",
    "Sem dados ainda — jogue sua primeira partida!",
    "Sem internet — um download, sempre com você",
    "Sem conta, sem cadastro", "Seus dados nunca são coletados",
    "Código aberto (MIT)", "Começar", "Sobre", "Licença",
    "Licenças de terceiros", "Apoiar",
    "boredom é grátis e sem anúncios — apoie se quiser:", "Código-fonte",
    "Política de privacidade", "Registro de erros", "{{count}} registros",
    "Limpar registro", "Sem anúncios", "Sem conta", "Sem rastreamento",
    "Totalmente offline",
  ],
  ru: [
    "классические настольные и логические игры", "Назад", "Новая игра",
    "Отменить", "Счёт", "Рекорд", "Скоро", "Игра окончена",
    "Попробовать снова", "Продолжить игру", "Настройки", "Тема", "Язык",
    "Текст", "Анимация", "Звук", "Вибрация", "Вкл.", "Выкл.", "Системная",
    "Полная", "Минимальная", "Системная", "Светлая", "Тёмная",
    "двигай, сливай, достигни", "логика 9x9", "Сапёр", "Мины",
    "нажимай, помечай, открывай", "Шахматы", "Шахматы", "офлайн ИИ",
    "{{value}} достигнуто!", "Нет ходов", "Игры", "Статистика", "Настройки",
    "Игр", "Рекорд", "Побед",
    "Пока нет данных — сыграйте первую партию!",
    "Без интернета — один запуск, всегда с вами",
    "Никаких аккаунтов и регистраций",
    "Ваши данные никогда не собираются", "Открытый код (MIT)", "Начать",
    "О приложении", "Лицензия", "Лицензии сторонних компонентов", "Поддержать",
    "boredom бесплатен и без рекламы — поддержите, если хотите:",
    "Исходный код", "Политика конфиденциальности", "Журнал ошибок",
    "{{count}} записей", "Очистить журнал", "Без рекламы", "Без аккаунта",
    "Без слежки", "Полностью офлайн",
  ],
  fr: [
    "jeux de société et de réflexion classiques", "Retour", "Nouvelle partie",
    "Annuler", "Score", "Record", "Bientôt", "Partie terminée", "Réessayer",
    "Continuer", "Réglages", "Thème", "Langue", "Texte", "Animations", "Son",
    "Vibration", "Activé", "Désactivé", "Système", "Complètes", "Réduites",
    "Système", "Clair", "Sombre", "glissez, fusionnez, atteignez",
    "logique 9x9", "Démineur", "Mines", "touchez, marquez, révélez", "Échecs",
    "Échecs", "IA hors ligne", "{{value}} atteint !", "Plus de coups", "Jouer",
    "Stats", "Réglages", "Parties", "Record", "Victoires",
    "Pas encore de données — jouez votre première partie !",
    "Sans internet — un téléchargement, toujours avec vous",
    "Sans compte ni inscription", "Vos données ne sont jamais collectées",
    "Code ouvert (MIT)", "Commencer", "À propos", "Licence",
    "Licences tierces", "Soutenir",
    "boredom est gratuit et sans pub — soutenez-le si vous le souhaitez :",
    "Code source", "Politique de confidentialité", "Journal des problèmes",
    "{{count}} entrées", "Effacer le journal", "Sans pub", "Sans compte",
    "Sans suivi", "100% hors ligne",
  ],
  pl: [
    "klasyczne gry planszowe i logiczne", "Wstecz", "Nowa gra", "Cofnij",
    "Wynik", "Rekord", "Wkrótce", "Koniec gry", "Spróbuj ponownie",
    "Graj dalej", "Ustawienia", "Motyw", "Język", "Czcionka", "Animacje",
    "Dźwięk", "Wibracje", "Wł.", "Wył.", "Systemowy", "Pełne", "Ograniczone",
    "Systemowy", "Jasny", "Ciemny", "przesuwaj, łącz, osiągnij",
    "logika 9x9", "Saper", "Miny", "stukaj, stawiaj flagi, odkrywaj", "Szachy",
    "Szachy", "AI offline", "{{value}} osiągnięte!", "Brak ruchów", "Graj",
    "Statystyki", "Ustawienia", "Gry", "Rekord", "Zwycięstwa",
    "Brak danych — zagraj swoją pierwszą grę!",
    "Bez internetu — jedna aplikacja, zawsze przy Tobie",
    "Bez konta i rejestracji", "Twoje dane nigdy nie są zbierane",
    "Otwarte oprogramowanie (MIT)", "Zaczynamy", "O aplikacji", "Licencja",
    "Licencje innych składników", "Wsparcie",
    "boredom jest darmowy i bez reklam — wesprzyj go, jeśli chcesz:",
    "Kod źródłowy", "Polityka prywatności", "Dziennik błędów",
    "{{count}} wpisów", "Wyczyść dziennik", "Bez reklam", "Bez konta",
    "Bez śledzenia", "Całkowicie offline",
  ],
  "zh-CN": [
    "经典棋牌与益智游戏", "返回", "新游戏", "撤销", "分数", "最高分", "即将推出",
    "游戏结束", "再试一次", "继续游戏", "设置", "主题", "语言", "字号", "动效",
    "音效", "振动", "开", "关", "跟随系统", "完整", "精简", "跟随系统", "浅色",
    "深色", "滑动、合并、冲击 2048", "9×9 逻辑推理", "扫雷", "扫雷",
    "点击、插旗、翻开", "国际象棋", "象棋", "离线 AI 对手", "达成 {{value}}！",
    "无路可走", "游戏", "统计", "设置", "局数", "最高分", "胜场",
    "暂无数据——开始你的第一局吧！", "无需联网——一次下载，随身畅玩",
    "无需注册账号", "绝不收集你的数据", "开源（MIT）", "开始游戏", "关于",
    "许可证", "第三方许可证", "支持我们",
    "boredom 免费且无广告——如果你愿意，可以支持我们：", "源代码", "隐私政策",
    "问题日志", "{{count}} 条记录", "清除日志", "无广告", "无账号", "无追踪",
    "完全离线",
  ],
  it: [
    "giochi classici da tavolo e di logica", "Indietro", "Nuova partita",
    "Annulla", "Punti", "Record", "Prossimamente", "Partita finita",
    "Riprova", "Continua a giocare", "Impostazioni", "Tema", "Lingua",
    "Testo", "Animazioni", "Suoni", "Vibrazione", "Attivo", "Disattivo",
    "Sistema", "Complete", "Ridotte", "Sistema", "Chiaro", "Scuro",
    "scorri, unisci, arriva", "logica 9x9", "Campo minato", "Mine",
    "tocca, segna, scopri", "Scacchi", "Scacchi", "IA offline",
    "{{value}} raggiunto!", "Nessuna mossa", "Gioca", "Statistiche",
    "Impostazioni", "Partite", "Record", "Vittorie",
    "Nessun dato ancora — gioca la tua prima partita!",
    "Senza internet — un download, sempre con te",
    "Niente account, niente registrazione",
    "I tuoi dati non vengono mai raccolti", "Codice aperto (MIT)", "Inizia",
    "Informazioni", "Licenza", "Licenze di terze parti", "Sostieni",
    "boredom è gratuito e senza pubblicità — sostienilo se vuoi:",
    "Codice sorgente", "Informativa sulla privacy", "Registro dei problemi",
    "{{count}} voci", "Svuota il registro", "Senza pubblicità",
    "Senza account", "Senza tracciamento", "Completamente offline",
  ],
  nl: [
    "klassieke bord- en puzzelspellen", "Terug", "Nieuw spel",
    "Ongedaan maken", "Score", "Record", "Binnenkort", "Game over",
    "Opnieuw proberen", "Verder spelen", "Instellingen", "Thema", "Taal",
    "Tekst", "Animaties", "Geluid", "Trillen", "Aan", "Uit", "Systeem",
    "Vol", "Beperkt", "Systeem", "Licht", "Donker",
    "schuif, voeg samen, bereik", "9x9 logica", "Mijnenveger", "Mijnen",
    "tik, markeer, open", "Schaken", "Schaken", "offline AI",
    "{{value}} gehaald!", "Geen zetten meer", "Spelen", "Statistieken",
    "Instellingen", "Spellen", "Record", "Winst",
    "Nog geen gegevens — speel je eerste potje!",
    "Geen internet nodig — één download, altijd bij de hand",
    "Geen account, geen registratie", "Je gegevens worden nooit verzameld",
    "Open source (MIT)", "Aan de slag", "Over", "Licentie",
    "Licenties van derden", "Steunen",
    "boredom is gratis en advertentievrij — steun als je wilt:", "Broncode",
    "Privacybeleid", "Foutlogboek", "{{count}} vermeldingen",
    "Logboek wissen", "Geen advertenties", "Geen account", "Geen tracking",
    "Volledig offline",
  ],
  uk: [
    "класичні настільні та логічні ігри", "Назад", "Нова гра", "Скасувати",
    "Рахунок", "Рекорд", "Незабаром", "Гру завершено", "Спробувати ще раз",
    "Грати далі", "Налаштування", "Тема", "Мова", "Текст", "Анімація", "Звук",
    "Вібрація", "Увімк.", "Вимк.", "Системна", "Повна", "Мінімальна",
    "Системна", "Світла", "Темна", "рухай, зливай, досягай", "логіка 9x9",
    "Сапер", "Міни", "тисни, став прапорці, відкривай", "Шахи", "Шахи",
    "офлайн ШІ", "{{value}} досягнуто!", "Немає ходів", "Ігри", "Статистика",
    "Налаштування", "Ігор", "Рекорд", "Перемог",
    "Даних ще немає — зіграйте першу партію!",
    "Без інтернету — завантаж раз, грай завжди",
    "Ніяких акаунтів і реєстрацій", "Ваші дані ніколи не збираються",
    "Відкритий код (MIT)", "Почати", "Про застосунок", "Ліцензія",
    "Ліцензії сторонніх компонентів", "Підтримати",
    "boredom безплатний і без реклами — підтримайте, якщо бажаєте:",
    "Вихідний код", "Політика конфіденційності", "Журнал помилок",
    "{{count}} записів", "Очистити журнал", "Без реклами", "Без акаунта",
    "Без стеження", "Повністю офлайн",
  ],
  ko: [
    "클래식 보드 & 두뇌 게임", "뒤로", "새 게임", "실행 취소", "점수",
    "최고 점수", "곧 출시", "게임 오버", "다시 시도", "계속하기", "설정",
    "테마", "언어", "글자 크기", "애니메이션", "소리", "진동", "켬", "끔",
    "시스템", "전체", "줄임", "시스템", "라이트", "다크", "밀고, 합치고, 도달",
    "9x9 논리", "지뢰찾기", "지뢰", "탭하고, 깃발 꽂고, 열기", "체스", "체스",
    "오프라인 AI", "{{value}} 달성!", "물러날 곳이 없습니다", "게임", "통계",
    "설정", "플레이", "최고", "승리",
    "데이터 없음 — 첫 게임을 시작해 보세요!",
    "인터넷 불필요 — 한 번의 다운로드, 언제나 함께", "계정도 회원가입도 없음",
    "어떤 데이터도 수집하지 않습니다", "오픈소스 (MIT)", "시작하기", "정보",
    "라이선스", "서드파티 라이선스", "후원",
    "boredom은 무료이고 광고가 없습니다 — 원하시면 후원해 주세요:", "소스 코드",
    "개인정보 처리방침", "오류 로그", "{{count}}개 항목", "로그 지우기",
    "광고 없음", "계정 없음", "추적 없음", "완전 오프라인",
  ],
  ja: [
    "クラシックなボード＆パズルゲーム", "戻る", "新しいゲーム", "元に戻す",
    "スコア", "最高得点", "近日公開", "ゲームオーバー", "もう一度挑戦",
    "続行する", "設定", "テーマ", "言語", "文字サイズ", "モーション", "効果音",
    "バイブ", "オン", "オフ", "システム", "フル", "控えめ", "システム",
    "ライト", "ダーク", "スライド、合体、達成", "9x9の論理", "マインスイーパ",
    "地雷", "タップ、旗、解放", "チェス", "チェス", "オフラインAI",
    "{{value}} 達成！", "手がありません", "プレイ", "統計", "設定", "プレイ数",
    "最高", "勝利数", "データがありません — まずは最初の一局を！",
    "ネット不要 — ワンダウンロードでいつでも一緒に", "アカウント登録不要",
    "データは一切収集しません", "オープンソース（MIT）", "はじめる",
    "このアプリについて", "ライセンス", "サードパーティ製ライセンス",
    "応援する", "boredomは無料・広告なし — よかったら応援してください：",
    "ソースコード", "プライバシーポリシー", "問題ログ", "{{count}}件",
    "ログを消去", "広告なし", "アカウントなし", "追跡なし", "完全オフライン",
  ],
  id: [
    "permainan papan & asah otak klasik", "Kembali", "Permainan baru",
    "Urungkan", "Skor", "Terbaik", "Segera", "Permainan selesai", "Coba lagi",
    "Lanjut bermain", "Pengaturan", "Tema", "Bahasa", "Teks", "Animasi",
    "Suara", "Getaran", "Aktif", "Nonaktif", "Sistem", "Penuh", "Minim",
    "Sistem", "Terang", "Gelap", "geser, gabung, raih", "logika 9x9",
    "Penyapu Ranjau", "Ranjau", "ketuk, tandai, buka", "Catur", "Catur",
    "AI luring", "{{value}} tercapai!", "Tak ada langkah lagi", "Main",
    "Statistik", "Setelan", "Main", "Terbaik", "Menang",
    "Belum ada data — mainkan permainan pertamamu!",
    "Tanpa internet — sekali unduh, selalu bersamamu",
    "Tanpa akun, tanpa pendaftaran", "Datamu tidak pernah dikumpulkan",
    "Sumber terbuka (MIT)", "Mulai", "Tentang", "Lisensi",
    "Lisensi pihak ketiga", "Dukung",
    "boredom gratis dan bebas iklan — dukung jika berkenan:", "Kode sumber",
    "Kebijakan privasi", "Log masalah", "{{count}} entri", "Bersihkan log",
    "Tanpa iklan", "Tanpa akun", "Tanpa pelacakan", "Sepenuhnya luring",
  ],
  vi: [
    "trò chơi bàn cờ và trí tuệ kinh điển", "Quay lại", "Ván mới", "Hoàn tác",
    "Điểm", "Kỷ lục", "Sắp có", "Kết thúc", "Chơi lại", "Chơi tiếp",
    "Cài đặt", "Chủ đề", "Ngôn ngữ", "Cỡ chữ", "Hiệu ứng", "Âm thanh",
    "Rung", "Bật", "Tắt", "Hệ thống", "Đầy đủ", "Giảm", "Hệ thống", "Sáng",
    "Tối", "trượt, gộp, đạt", "logic 9x9", "Dò mìn", "Mìn",
    "chạm, cắm cờ, mở", "Cờ vua", "Cờ vua", "AI ngoại tuyến", "Đạt {{value}}!",
    "Hết nước đi", "Chơi", "Thống kê", "Cài đặt", "Ván", "Kỷ lục", "Thắng",
    "Chưa có dữ liệu — hãy chơi ván đầu tiên!",
    "Không cần internet — tải một lần, chơi mọi lúc",
    "Không tài khoản, không đăng ký", "Dữ liệu của bạn không bao giờ bị thu thập",
    "Mã nguồn mở (MIT)", "Bắt đầu", "Giới thiệu", "Giấy phép",
    "Giấy phép bên thứ ba", "Ủng hộ",
    "boredom miễn phí và không quảng cáo — ủng hộ nếu bạn muốn:", "Mã nguồn",
    "Chính sách bảo mật", "Nhật ký lỗi", "{{count}} mục", "Xóa nhật ký",
    "Không quảng cáo", "Không tài khoản", "Không theo dõi",
    "Hoàn toàn ngoại tuyến",
  ],
  cs: [
    "klasické deskové a logické hry", "Zpět", "Nová hra", "Vrátit", "Skóre",
    "Rekord", "Brzy", "Konec hry", "Zkusit znovu", "Pokračovat", "Nastavení",
    "Motiv", "Jazyk", "Text", "Animace", "Zvuk", "Vibrace", "Zap.", "Vyp.",
    "Systém", "Plné", "Omezené", "Systém", "Světlý", "Tmavý",
    "posouvej, spoj, dosáhni", "logika 9x9", "Minér", "Miny",
    "klepej, označ, odkryj", "Šachy", "Šachy", "AI offline",
    "{{value}} dosaženo!", "Žádné tahy", "Hrát", "Statistiky", "Nastavení",
    "Hry", "Rekord", "Výhry", "Zatím žádná data — zahraj si první hru!",
    "Bez internetu — jedno stažení, vždy s tebou",
    "Žádné účty ani registrace", "Tvoje data nikdy nejsou shromažďována",
    "Open source (MIT)", "Začít", "O aplikaci", "Licence",
    "Licence třetích stran", "Podpořit",
    "boredom je zdarma a bez reklam — podpoř ho, pokud chceš:", "Zdrojový kód",
    "Zásady ochrany osobních údajů", "Protokol chyb", "{{count}} záznamů",
    "Vymazat protokol", "Bez reklam", "Bez účtu", "Bez sledování",
    "Plně offline",
  ],
  hu: [
    "klasszikus táblás és logikai játékok", "Vissza", "Új játék",
    "Visszavonás", "Pontszám", "Rekord", "Hamarosan", "Vége a játéknak",
    "Újra próbálkozás", "Játék folytatása", "Beállítások", "Téma", "Nyelv",
    "Szöveg", "Animáció", "Hang", "Rezgés", "Be", "Ki", "Rendszer", "Teljes",
    "Csökkentett", "Rendszer", "Világos", "Sötét",
    "csúsztass, egyesíts, érd el", "9x9 logika", "Aknakereső", "Aknák",
    "koppints, jelölj, felfed", "Sakk", "Sakk", "offline MI",
    "{{value}} elérve!", "Nincs több lépés", "Játék", "Statisztika",
    "Beállítások", "Játszmák", "Rekord", "Győzelmek",
    "Még nincs adat — játszd le az első játszmádat!",
    "Internet nélkül — egy letöltés, mindig veled",
    "Nincs fiók, nincs regisztráció", "Az adataid soha nem gyűjtjük",
    "Nyílt forráskód (MIT)", "Kezdés", "Névjegy", "Licenc",
    "Harmadik féltől származó licencek", "Támogatás",
    "a boredom ingyenes és reklámmentes — támogasd, ha szeretnéd:",
    "Forráskód", "Adatvédelmi irányelvek", "Hibanapló", "{{count}} bejegyzés",
    "Napló törlése", "Nincs reklám", "Nincs fiók", "Nincs követés",
    "Teljesen offline",
  ],
  sv: [
    "klassiska bräd- och tankespel", "Tillbaka", "Nytt spel", "Ångra",
    "Poäng", "Rekord", "Snart", "Spelet är slut", "Försök igen",
    "Spela vidare", "Inställningar", "Tema", "Språk", "Text", "Animeringar",
    "Ljud", "Vibration", "På", "Av", "System", "Full", "Reducerad", "System",
    "Ljust", "Mörkt", "swipa, slå samman, nå", "9x9-logik", "Minröjare",
    "Minor", "tryck, markera, öppna", "Schack", "Schack", "offline-ASI",
    "{{value}} uppnått!", "Inga drag kvar", "Spela", "Statistik",
    "Inställn.", "Spel", "Rekord", "Vinster",
    "Ingen data än — spela ditt första spel!",
    "Utan internet — en hämtning, alltid med dig",
    "Inget konto, ingen registrering", "Dina data samlas aldrig in",
    "Öppen källkod (MIT)", "Börja", "Om", "Licens", "Tredjepartslicenser",
    "Stöd", "boredom är gratis och reklamfritt — stöd om du vill:", "Källkod",
    "Integritetspolicy", "Problemlogg", "{{count}} poster", "Rensa loggen",
    "Ingen reklam", "Inget konto", "Ingen spårning", "Helt offline",
  ],
  da: [
    "klassiske bræt- og tænkespil", "Tilbage", "Nyt spil", "Fortryd",
    "Point", "Rekord", "Snart", "Spillet er slut", "Prøv igen", "Spil videre",
    "Indstillinger", "Tema", "Sprog", "Tekst", "Animation", "Lyd",
    "Vibration", "Til", "Fra", "System", "Fuld", "Reduceret", "System", "Lys",
    "Mørk", "skub, fusionér, nå", "9x9-logik", "Minerydder", "Miner",
    "tryk, markér, åbn", "Skak", "Skak", "offline AI", "{{value}} nået!",
    "Ingen træk tilbage", "Spil", "Statistik", "Indstillinger", "Spil",
    "Rekord", "Sejre", "Endnu ingen data — spil din første runde!",
    "Uden internet — én download, altid med dig",
    "Ingen konto, ingen oprettelse", "Dine data indsamles aldrig",
    "Open source (MIT)", "Start", "Om", "Licens", "Tredjepartslicenser",
    "Støt", "boredom er gratis og reklamefri — støt hvis du har lyst:",
    "Kildekode", "Privatlivspolitik", "Fejllog", "{{count}} elementer",
    "Ryd loggen", "Ingen reklamer", "Ingen konto", "Ingen sporing",
    "Helt offline",
  ],
  nb: [
    "klassiske brett- og tenkespill", "Tilbake", "Nytt spill", "Angre",
    "Poeng", "Rekord", "Snart", "Spillet er over", "Prøv på nytt",
    "Spill videre", "Innstillinger", "Tema", "Språk", "Tekst", "Animasjon",
    "Lyd", "Vibrasjon", "På", "Av", "System", "Full", "Redusert", "System",
    "Lys", "Mørk", "dytt, slå sammen, nå", "9x9-logikk", "Minerydder",
    "Miner", "trykk, merk, åpne", "Sjakk", "Sjakk", "KI uten nett",
    "{{value}} nådd!", "Ingen trekk igjen", "Spill", "Statistikk",
    "Innstillinger", "Spill", "Rekord", "Seire",
    "Ingen data ennå — spill første runde!",
    "Uten internett — én nedlasting, alltid med deg",
    "Ingen konto, ingen registrering", "Dataene dine samles aldri inn",
    "Åpen kildekode (MIT)", "Start", "Om", "Lisens", "Tredjepartslisenser",
    "Støtt", "boredom er gratis og uten reklame — støtt gjerne:", "Kildekode",
    "Personvernerklæring", "Feillogg", "{{count}} oppføringer", "Tøm loggen",
    "Uten reklame", "Uten konto", "Uten sporing", "Helt uten nett",
  ],
  fi: [
    "klassisia lauta- ja älypelejä", "Takaisin", "Uusi peli", "Kumoa",
    "Pisteet", "Ennätys", "Tulossa", "Peli ohi", "Yritä uudelleen",
    "Jatka pelaamista", "Asetukset", "Teema", "Kieli", "Teksti", "Animaatiot",
    "Äänet", "Värinä", "Päällä", "Pois", "Järjestelmä", "Täysi", "Vähäinen",
    "Järjestelmä", "Vaalea", "Tumma", "liu'uta, yhdistä, saavuta",
    "9x9-logiikka", "Miinalaskija", "Miinat", "napauta, merkitse, avaa",
    "Shakki", "Shakki", "offline-tekoäly", "{{value}} saavutettu!",
    "Siirtoja ei jäljellä", "Pelit", "Tilastot", "Asetukset", "Pelit",
    "Ennätys", "Voitot", "Ei tietoja vielä — pelaa ensimmäinen pelisi!",
    "Ei internetiä — yksi lataus, aina mukana",
    "Ei tiliä, ei rekisteröitymistä", "Tietojasi ei koskaan kerätä",
    "Avoin lähdekoodi (MIT)", "Aloita", "Tietoja", "Lisenssi",
    "Kolmannen osapuolen lisenssit", "Tue",
    "boredom on ilmainen ja mainosvapaa — tue halutessasi:", "Lähdekoodi",
    "Tietosuojakäytäntö", "Virheloki", "{{count}} merkintää",
    "Tyhjennä loki", "Ei mainoksia", "Ei tiliä", "Ei seurantaa",
    "Täysin offline",
  ],
  ro: [
    "jocuri clasice de table și logică", "Înapoi", "Joc nou", "Anulează",
    "Scor", "Record", "În curând", "Joc terminat", "Încearcă din nou",
    "Continuă", "Setări", "Temă", "Limbă", "Text", "Animații", "Sunet",
    "Vibrații", "Pornit", "Oprit", "Sistem", "Complete", "Reduse", "Sistem",
    "Luminos", "Întunecat", "glisează, combină, atinge", "logică 9x9", "Mine",
    "Mine", "atinge, marchează, descoperă", "Șah", "Șah", "AI offline",
    "{{value}} atins!", "Nu mai există mutări", "Joacă", "Statistici",
    "Setări", "Jocuri", "Record", "Victorii",
    "Încă nu există date — joacă primul tău joc!",
    "Fără internet — o singură descărcare, mereu cu tine",
    "Fără cont, fără înregistrare", "Datele tale nu sunt colectate niciodată",
    "Cod deschis (MIT)", "Start", "Despre", "Licență", "Licențe terțe",
    "Susține", "boredom este gratuit și fără reclame — susține-l dacă dorești:",
    "Cod sursă", "Politica de confidențialitate", "Jurnal de probleme",
    "{{count}} intrări", "Șterge jurnalul", "Fără reclame", "Fără cont",
    "Fără urmărire", "Complet offline",
  ],
  el: [
    "κλασικά επιτραπέζια και παιχνίδια λογικής", "Πίσω", "Νέο παιχνίδι",
    "Αναίρεση", "Σκορ", "Ρεκόρ", "Σύντομα", "Τέλος παιχνιδιού", "Δοκιμή ξανά",
    "Συνέχεια", "Ρυθμίσεις", "Θέμα", "Γλώσσα", "Κείμενο", "Κινήσεις", "Ήχος",
    "Δόνηση", "Ναι", "Όχι", "Σύστημα", "Πλήρεις", "Μειωμένες", "Σύστημα",
    "Φωτεινό", "Σκοτεινό", "σύρε, ένωσε, κατάφερε", "λογική 9x9",
    "Ναρκαπολύτης", "Νάρκες", "πάτα, σημείωσε, αποκάλυψε", "Σκάκι", "Σκάκι",
    "ΤΝ offline", "Έγινε {{value}}!", "Δεν υπάρχουν κινήσεις", "Παίξε",
    "Στατιστικά", "Ρυθμίσεις", "Παιχνίδια", "Ρεκόρ", "Νίκες",
    "Κανένα δεδομένο ακόμα — παίξε το πρώτο παιχνίδι!",
    "Χωρίς internet — μία λήψη, πάντα μαζί σου",
    "Χωρίς λογαριασμό, χωρίς εγγραφή", "Τα δεδομένα σου δεν συλλέγονται ποτέ",
    "Ανοιχτός κώδικας (MIT)", "Έναρξη", "Σχετικά", "Άδεια", "Άδειες τρίτων",
    "Υποστήριξη",
    "το boredom είναι δωρεάν και χωρίς διαφημίσεις — υποστήριξέ το αν θέλεις:",
    "Πηγαίος κώδικας", "Πολιτική απορρήτου", "Καταγραφή προβλημάτων",
    "{{count}} καταχωρίσεις", "Καθαρισμός", "Χωρίς διαφημίσεις",
    "Χωρίς λογαριασμό", "Χωρίς παρακολούθηση", "Πλήρως offline",
  ],
  ar: [
    "ألعاب لوحية وذهنية كلاسيكية", "رجوع", "لعبة جديدة", "تراجع", "النقاط",
    "الأفضل", "قريبًا", "انتهت اللعبة", "حاول مرة أخرى", "متابعة اللعب",
    "الإعدادات", "المظهر", "اللغة", "النص", "الحركة", "الصوت", "الاهتزاز",
    "تشغيل", "إيقاف", "النظام", "كاملة", "مخففة", "النظام", "فاتح", "داكن",
    "اسحب، ادمج، وصل", "منطق 9×9", "كاسحة الألغام", "ألغام",
    "اضغط، علّم، اكشف", "الشطرنج", "شطرنج", "ذكاء اصطناعي دون اتصال",
    "وصلت إلى {{value}}!", "لا حركات متاحة", "لعب", "الإحصائيات", "الإعدادات",
    "ألعاب", "الأفضل", "انتصارات", "لا بيانات بعد — العب لعبتك الأولى!",
    "بدون إنترنت — تنزيل واحد يبقى معك دائمًا", "لا حساب ولا تسجيل",
    "لا يتم جمع بياناتك أبدًا", "مفتوح المصدر (MIT)", "ابدأ", "حول", "الترخيص",
    "تراخيص الطرف الثالث", "ادعم",
    "boredom مجاني وبدون إعلانات — ادعمه إن أردت:", "الشفرة المصدرية",
    "سياسة الخصوصية", "سجل المشاكل", "{{count}} سجل", "مسح السجل",
    "بلا إعلانات", "بلا حساب", "بلا تتبع", "دون اتصال بالكامل",
  ],
  fa: [
    "بازی‌های فکری و تخته‌ای کلاسیک", "بازگشت", "بازی جدید", "واگرد", "امتیاز",
    "رکورد", "به‌زودی", "بازی تمام شد", "تلاش دوباره", "ادامه بازی",
    "تنظیمات", "پوسته", "زبان", "متن", "جنبش", "صدا", "لرزش", "روشن",
    "خاموش", "سامانه", "کامل", "کم", "سامانه", "روشن", "تیره",
    "بکش، ترکیب کن، برسان", "منطق ۹×۹", "مین‌روب", "مین",
    "بزن، علامت بزن، باز کن", "شطرنج", "شطرنج", "هوش مصنوعی آفلاین",
    "{{value}} محقق شد!", "حرکتی نمانده", "بازی", "آمار", "تنظیمات", "بازی‌ها",
    "رکورد", "بردها", "داده‌ای نیست — اولین بازی‌ات را بکن!",
    "بدون اینترنت — یک بار دریافت، همیشه همراه", "بدون حساب، بدون ثبت‌نام",
    "داده‌های شما هرگز جمع نمی‌شود", "متن‌باز (MIT)", "شروع", "درباره",
    "مجوز", "مجوزهای شخص ثالث", "حمایت",
    "boredom رایگان و بدون آگهی است — اگر خواستید حمایت کنید:", "کد منبع",
    "حریم خصوصی", "گزارش خطاها", "{{count}} مورد", "پاک کردن گزارش",
    "بدون آگهی", "بدون حساب", "بدون ردیابی", "کاملاً آفلاین",
  ],
  th: [
    "เกมกระดานและเกมฝึกสมองคลาสสิก", "ย้อนกลับ", "เกมใหม่", "ยกเลิกการกระทำ",
    "คะแนน", "คะแนนสูงสุด", "เร็วๆ นี้", "จบเกม", "ลองอีกครั้ง", "เล่นต่อ",
    "การตั้งค่า", "ธีม", "ภาษา", "ขนาดตัวอักษร", "แอนิเมชัน", "เสียง",
    "การสั่น", "เปิด", "ปิด", "ตามระบบ", "เต็ม", "น้อย", "ตามระบบ", "สว่าง",
    "มืด", "เลื่อน รวม ไปให้ถึง", "ตรรกะ 9x9", "กวาดทุ่นระเบิด", "ทุ่น",
    "แตะ ปักธง เปิด", "หมากรุก", "หมากรุก", "AI ออฟไลน์", "ถึง {{value}} แล้ว!",
    "ไม่มีตาเดินเหลือ", "เล่น", "สถิติ", "ตั้งค่า", "เกม", "สูงสุด", "ชนะ",
    "ยังไม่มีข้อมูล — เล่นเกมแรกของคุณเลย!",
    "ไม่ต้องใช้อินเทอร์เน็ต — ดาวน์โหลดครั้งเดียว เล่นได้ทุกที่",
    "ไม่มีบัญชี ไม่ต้องลงทะเบียน", "ไม่มีการเก็บข้อมูลของคุณ",
    "โอเพนซอร์ส (MIT)", "เริ่มเล่น", "เกี่ยวกับ", "สัญญาอนุญาต",
    "สัญญาอนุญาตของบุคคลที่สาม", "สนับสนุน",
    "boredom ฟรีและไม่มีโฆษณา — สนับสนุนได้ตามใจคุณ:", "ซอร์สโค้ด",
    "นโยบายความเป็นส่วนตัว", "บันทึกปัญหา", "{{count}} รายการ", "ล้างบันทึก",
    "ไม่มีโฆษณา", "ไม่มีบัญชี", "ไม่มีการติดตาม", "ออฟไลน์อย่างสมบูรณ์",
  ],
  hi: [
    "क्लासिक बोर्ड और दिमागी खेल", "वापस", "नया खेल", "वाप लें", "स्कोर",
    "सर्वश्रेष्ठ", "जल्द", "खेल खत्म", "फिर से कोशिश करें", "खेलते रहें",
    "सेटिंग्स", "थीम", "भाषा", "टेक्स्ट", "एनिमेशन", "आवाज़", "कंपन", "चालू",
    "बंद", "सिस्टम", "पूरा", "कम", "सिस्टम", "लाइट", "डार्क",
    "स्लाइड करें, मिलाएँ, पहुँचें", "9x9 तर्क", "माइनस्वीपर", "माइनें",
    "दबाएँ, चिह्नित करें, खोलें", "शतरंज", "शतरंज", "ऑफ़लाइन AI",
    "{{value}} पूरा हुआ!", "कोई चाल नहीं बची", "खेलें", "आँकड़े", "सेटिंग्स",
    "खेल", "सर्वश्रेष्ठ", "जीत",
    "अभी कोई डेटा नहीं — अपना पहला खेल खेलें!",
    "इंटरनेट की ज़रूरत नहीं — एक बार डाउनलोड, हमेशा साथ",
    "न कोई खाता, न साइन-अप", "आपका डेटा कभी एकत्र नहीं होता",
    "ओपन सोर्स (MIT)", "खेलना शुरू करें", "ऐप के बारे में", "लाइसेंस",
    "थर्ड-पार्टी लाइसेंस", "सहायता करें",
    "boredom मुफ़्त और विज्ञापन-मुक्त है — चाहें तो समर्थन दें:", "सोर्स कोड",
    "गोपनीयता नीति", "समस्या लॉग", "{{count}} प्रविष्टियाँ", "लॉग साफ़ करें",
    "कोई विज्ञापन नहीं", "कोई खाता नहीं", "कोई ट्रैकिंग नहीं",
    "पूर्णतः ऑफ़लाइन",
  ],
  bg: [
    "класически настолни и логически игри", "Назад", "Нова игра", "Отмени",
    "Точки", "Рекорд", "Скоро", "Играта свърши", "Опитай отново", "Продължи",
    "Настройки", "Тема", "Език", "Текст", "Анимации", "Звук", "Вибрация",
    "Вкл.", "Изкл.", "Системна", "Пълни", "Ограничени", "Системна", "Светла",
    "Тъмна", "мести, обединявай, стигни", "логика 9x9", "Мини", "Мини",
    "натисни, отбележи, открий", "Шах", "Шах", "ИИ офлайн",
    "{{value}} постигнато!", "Няма възможни ходове", "Игри", "Статистика",
    "Настройки", "Игри", "Рекорд", "Победи",
    "Няма данни все още — изиграй първата си игра!",
    "Без интернет — едно изтегляне, винаги с теб",
    "Без акаунт, без регистрация", "Данните ти никога не се събират",
    "Отворен код (MIT)", "Начало", "Относно", "Лиценз",
    "Лицензи на трети страни", "Подкрепи",
    "boredom е безплатен и без реклами — подкрепи, ако желаеш:", "Изходен код",
    "Политика за поверителност", "Дневник с грешки", "{{count}} записа",
    "Изчисти дневника", "Без реклами", "Без акаунт", "Без проследяване",
    "Напълно офлайн",
  ],
  hr: [
    "klasične društvene i logičke igre", "Natrag", "Nova igra", "Poništi",
    "Bodovi", "Rekord", "Uskoro", "Kraj igre", "Pokušaj ponovno",
    "Nastavi igrati", "Postavke", "Tema", "Jezik", "Tekst", "Animacije",
    "Zvuk", "Vibracije", "Uklj.", "Isklj.", "Sustav", "Pune", "Smanjene",
    "Sustav", "Svijetla", "Tamna", "povuci, spoji, dostigni", "logika 9x9",
    "Minolomac", "Mine", "dotakni, označi, otkrij", "Šah", "Šah",
    "AI offline", "{{value}} dosegnuto!", "Nema više poteza", "Igraj",
    "Statistika", "Postavke", "Igre", "Rekord", "Pobjede",
    "Još nema podataka — odigraj svoju prvu igru!",
    "Bez interneta — jedno preuzimanje, uvijek s tobom",
    "Bez računa, bez registracije", "Tvoji se podaci nikada ne prikupljaju",
    "Otvoreni kod (MIT)", "Počni", "O aplikaciji", "Licenca",
    "Licence trećih strana", "Podrži",
    "boredom je besplatan i bez reklama — podrži ga ako želiš:",
    "Izvorni kod", "Pravila privatnosti", "Dnevnik grešaka", "{{count}} unosa",
    "Očisti dnevnik", "Bez reklama", "Bez računa", "Bez praćenja",
    "Potpuno offline",
  ],
  he: [
    "משחקי לוח וחשיבה קלאסיים", "חזרה", "משחק חדש", "ביטול", "ניקוד", "שיא",
    "בקרוב", "המשחק נגמר", "נסו שוב", "המשיכו לשחק", "הגדרות", "ערכת נושא",
    "שפה", "טקסט", "אנימציות", "צלילים", "רטט", "מופעל", "כבוי", "מערכת",
    "מלא", "מפחית", "מערכת", "בהיר", "כהה", "החליקו, מיזגו, הגיעו",
    "לוגיקה 9x9", "מוקשים", "מוקשים", "נגיעה, סימון, חשיפה", "שחמט", "שחמט",
    "בינה מלאכותית ללא רשת", "{{value}} הושג!", "אין מהלכים", "משחק",
    "סטטיסטיקה", "הגדרות", "משחקים", "שיא", "ניצחונות",
    "אין נתונים עדיין — שחקו את המשחק הראשון!",
    "בלי אינטרנט — הורדה אחת, תמיד איתך", "בלי חשבון, בלי הרשמה",
    "הנתונים שלכם לעולם אינם נאספים", "קוד פתוח (MIT)", "התחלה", "אודות",
    "רישיון", "רישיונות צד ג׳", "תמיכה",
    "boredom הוא חינמי וללא פרסומות — תמכו אם בא לכם:", "קוד מקור",
    "מדיניות פרטיות", "יומן תקלות", "{{count}} רשומות", "ניקוי היומן",
    "בלי פרסומות", "בלי חשבון", "בלי מעקב", "לחלוטין ללא רשת",
  ],
};

// Keys added after the first machine-translation pass: fully translated for
// the curated languages, English fallback for the rest (community PRs
// welcome — see CONTRIBUTING.md).
const EXTRA = {
  en: {
    // M7 — new-UI keys (English fallback for languages without a curation yet)
    "welcome.pitch":
      "no internet needed — one download, always with you. no account, no sign-up. your data is never collected. open source.",
    "theme.special": "Special",
    "common.prev": "Previous",
    "common.next": "Next",
    "about.version": "Version",
    "about.devs": "Developers",
    "about.contributors": "Contributors",
    "about.devBuild": "development build",
    "about.licensesShort": "Licenses",
    "about.sourceShort": "Source",
    "about.devsShort": "Devs",
    "game.mahjong": "Mahjong",
    "game.mahjong.card": "Mahjong",
    "game.battleship": "Battleship",
    "game.battleship.card": "Battleship",
    "backup.title": "Backup",
    "backup.note":
      "Your progress lives only on this device. System backup covers it automatically, or keep a copy in your Documents folder.",
    "backup.export": "Export",
    "backup.import": "Import",
    "backup.exported": "Backup saved to Documents",
    "backup.imported": "{{count}} entries restored",
    "backup.failed": "Something went wrong",
  },
  tr: {
    "welcome.pitch":
      "internet gerekmez — tek indirme, her zaman yanında. hesap yok, üyelik yok. verilerin asla toplanmaz. açık kaynak.",
    "theme.special": "Özel",
    "common.prev": "Önceki",
    "common.next": "Sonraki",
    "about.version": "Sürüm",
    "about.devs": "Geliştiriciler",
    "about.contributors": "Katkıda bulunanlar",
    "about.devBuild": "geliştirme derlemesi",
    "about.licensesShort": "Lisanslar",
    "about.sourceShort": "Kaynak",
    "about.devsShort": "Ekip",
    "game.mahjong": "Mahjong",
    "game.mahjong.card": "Mahjong",
    "game.battleship": "Amiral Battı",
    "game.battleship.card": "Amiral Battı",
    "backup.title": "Yedek",
    "backup.note":
      "İlerlemen sadece bu cihazda durur. Sistem yedeği otomatik kapsar; istersen Belgeler klasörüne bir kopya alabilirsin.",
    "backup.export": "Dışa aktar",
    "backup.import": "İçe aktar",
    "backup.exported": "Yedek Belgeler'e kaydedildi",
    "backup.imported": "{{count}} kayıt geri yüklendi",
    "backup.failed": "Bir şey ters gitti",
  },
  de: {
    "welcome.pitch":
      "ohne Internet — ein Download, immer dabei. kein Konto, keine Anmeldung. deine Daten werden nie erfasst. Open Source.",
    "theme.special": "Spezial",
    "common.prev": "Zurück",
    "common.next": "Weiter",
    "about.version": "Version",
    "about.devs": "Entwickler",
    "about.contributors": "Mitwirkende",
    "about.devBuild": "Entwicklungsversion",
    "about.licensesShort": "Lizenzen",
    "about.sourceShort": "Quellcode",
    "about.devsShort": "Team",
    "game.mahjong": "Mahjong",
    "game.mahjong.card": "Mahjong",
    "game.battleship": "Schiffe versenken",
    "game.battleship.card": "Schiffe",
    "backup.title": "Sicherung",
    "backup.note":
      "Dein Fortschritt bleibt nur auf diesem Gerät. Die Systemsicherung erledigt das automatisch — oder speichere eine Kopie im Ordner „Dokumente“.",
    "backup.export": "Exportieren",
    "backup.import": "Importieren",
    "backup.exported": "Sicherung in Dokumente gespeichert",
    "backup.imported": "{{count}} Einträge wiederhergestellt",
    "backup.failed": "Etwas ist schiefgelaufen",
  },
  es: {
    "welcome.pitch":
      "sin internet — una descarga, siempre contigo. sin cuentas ni registros. tus datos nunca se recogen. código abierto.",
    "theme.special": "Especial",
    "common.prev": "Anterior",
    "common.next": "Siguiente",
    "about.version": "Versión",
    "about.devs": "Desarrolladores",
    "about.contributors": "Colaboradores",
    "about.devBuild": "versión de desarrollo",
    "about.licensesShort": "Licencias",
    "about.sourceShort": "Código",
    "about.devsShort": "Devs",
    "game.mahjong": "Mahjong",
    "game.mahjong.card": "Mahjong",
    "game.battleship": "Hundir la flota",
    "game.battleship.card": "Flota",
    "backup.title": "Copia de seguridad",
    "backup.note":
      "Tu progreso vive solo en este dispositivo. La copia del sistema la cubre automáticamente, o guarda una copia en la carpeta Documentos.",
    "backup.export": "Exportar",
    "backup.import": "Importar",
    "backup.exported": "Copia guardada en Documentos",
    "backup.imported": "{{count}} entradas restauradas",
    "backup.failed": "Algo salió mal",
  },
  ru: {
    "welcome.pitch":
      "без интернета — одно скачивание, всегда с вами. без аккаунта и регистрации. ваши данные никогда не собираются. открытый код.",
    "theme.special": "Особая",
    "common.prev": "Назад",
    "common.next": "Далее",
    "about.version": "Версия",
    "about.devs": "Разработчики",
    "about.contributors": "Участники",
    "about.devBuild": "версия для разработки",
    "about.licensesShort": "Лицензии",
    "about.sourceShort": "Код",
    "about.devsShort": "Команда",
    "game.mahjong": "Маджонг",
    "game.mahjong.card": "Маджонг",
    "game.battleship": "Морской бой",
    "game.battleship.card": "Морской бой",
    "backup.title": "Резервная копия",
    "backup.note":
      "Прогресс хранится только на этом устройстве. Системное резервное копирование покрывает его автоматически, либо сохраните копию в папке «Документы».",
    "backup.export": "Экспорт",
    "backup.import": "Импорт",
    "backup.exported": "Копия сохранена в «Документы»",
    "backup.imported": "Записей восстановлено: {{count}}",
    "backup.failed": "Что-то пошло не так",
  },
};

const out = {};
mkdirSync("src/locales", { recursive: true });
for (const [code, pack] of Object.entries(PACKS)) {
  if (pack.length !== KEYS.length)
    throw new Error(`${code}: ${pack.length} strings, expected ${KEYS.length}`);
  const dict = { "app.name": "boredom" };
  KEYS.forEach((key, i) => (dict[key] = pack[i]));
  // static keys shared by all languages
  dict["game.2048"] = "2048";
  dict["game.2048.card"] = "2048";
  dict["game.sudoku"] = "Sudoku";
  dict["game.sudoku.card"] = "Sudoku";
  dict["game.chess.card"] = dict["game.chess"];
  dict["textsize.s"] = "S";
  dict["textsize.m"] = "M";
  dict["textsize.l"] = "L";
  dict["textsize.xl"] = "XL";
  for (const [suffix, value] of Object.entries(PLURALS[code] ?? {}))
    dict[`about.crashesShow${suffix}`] = value;
  Object.assign(dict, EXTRA.en, EXTRA[code] ?? {});
  writeFileSync(
    `src/locales/${code}.json`,
    JSON.stringify(dict, null, 2) + "\n",
  );
  out[code] = Object.keys(dict).length;
}
console.log(
  `src/locales: ${Object.keys(out).length} languages`,
  Object.entries(out)
    .slice(0, 2)
    .map(([c, n]) => `(${c}: ${n} keys)`)
    .join(" "),
);

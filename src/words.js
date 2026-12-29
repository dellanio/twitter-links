// Rótulos na ordem de steps. Os valores da campanha são inseridos como texto.
export const words = {
  pt: {
    language: "Idioma", edit: "Configurar", title: ["Desbloqueie", "seu link."],
    privacy: "Não pedimos seu login ou senha.", by: "Criado por",
    labels: ["Post", "Seguir", "Interagir", "Acesso"], tag: "Etapa {n} de {total}", unlock: "Acesso liberado",
    headings: ["Cole o link do post", "Siga @{x}", "Curta e reposte", "Seu link está pronto!"],
    descriptions: ["Copie o link de uma publicação no X e cole abaixo.", "Abra o perfil, siga a conta no X e volte a esta página.", "Abra o post no X, curta e reposte. Depois, volte aqui.", "Abra o conteúdo em uma nova aba."],
    buttons: ["Colar", "Seguir no X", "Abrir post no X", "Acessar conteúdo"],
    field: "Link do post no X", back: "Voltar", next: "Continuar", finished: "Concluída",
    done: ["Link aceito", "Perfil aberto", "Post aberto", ""],
    invalid: "Use um link como x.com/perfil/status/123.",
    clipboard: "Pressione o campo para colar ou use Ctrl/⌘ + V.",
    first: "Toque primeiro em “{action}”.", wait: "Aguarde {n} s para continuar.",
    early: "Você voltou cedo. Aguarde mais {n} s.", ready: "Já pode continuar."
  },
  en: {
    language: "Language", edit: "Configure", title: ["Unlock", "your link."],
    privacy: "We never ask for your login or password.", by: "Created by",
    labels: ["Post", "Follow", "Engage", "Access"], tag: "Step {n} of {total}", unlock: "Access granted",
    headings: ["Paste the post link", "Follow @{x}", "Like and repost", "Your link is ready!"],
    descriptions: ["Copy a link to a post on X and paste it below.", "Follow the account on X, then come back here.", "Like and repost the post on X, then come back here.", "Open the content in a new tab."],
    buttons: ["Paste", "Follow on X", "Open post on X", "Open content"],
    field: "X post link", back: "Back", next: "Continue", finished: "Complete",
    done: ["Post link accepted", "Profile opened", "Post opened", ""],
    invalid: "Use a link like x.com/username/status/123.",
    clipboard: "Press and hold the field or use Ctrl/⌘ + V.",
    first: "Tap “{action}” first.", wait: "Wait {n} s to continue.",
    early: "You came back too soon. Wait {n} s.", ready: "You can continue now."
  },
  es: {
    language: "Idioma", edit: "Configurar", title: ["Desbloquea", "tu enlace."],
    privacy: "Nunca pedimos tu usuario ni contraseña.", by: "Creado por",
    labels: ["Post", "Seguir", "Interactuar", "Acceso"], tag: "Paso {n} de {total}", unlock: "Acceso permitido",
    headings: ["Pega el enlace del post", "Sigue a @{x}", "Me gusta y repost", "¡Tu enlace está listo!"],
    descriptions: ["Copia el enlace de una publicación de X y pégalo aquí.", "Abre el perfil, sigue la cuenta en X y vuelve aquí.", "Abre la publicación, dale a Me gusta, repóstala y vuelve.", "Abre el contenido en una pestaña nueva."],
    buttons: ["Pegar", "Seguir en X", "Abrir post en X", "Abrir contenido"],
    field: "Enlace del post en X", back: "Atrás", next: "Continuar", finished: "Completado",
    done: ["Enlace aceptado", "Perfil abierto", "Publicación abierta", ""],
    invalid: "Usa un enlace como x.com/perfil/status/123.",
    clipboard: "Mantén pulsado el campo o usa Ctrl/⌘ + V.",
    first: "Toca primero «{action}».", wait: "Espera {n} s para continuar.",
    early: "Has vuelto pronto. Espera {n} s más.", ready: "Ya puedes continuar."
  },
  fr: {
    language: "Langue", edit: "Configurer", title: ["Débloquez", "votre lien."],
    privacy: "Aucun identifiant ou mot de passe requis.", by: "Créé par",
    labels: ["Post", "Suivre", "Interagir", "Accès"], tag: "Étape {n} sur {total}", unlock: "Accès autorisé",
    headings: ["Collez le lien du post", "Suivez @{x}", "Aimez et republiez", "Votre lien est prêt !"],
    descriptions: ["Copiez le lien d’une publication sur X et collez-le ici.", "Suivez le compte sur X et revenez ici.", "Aimez la publication, republiez-la et revenez ici.", "Ouvrez le contenu dans un nouvel onglet."],
    buttons: ["Coller", "Suivre sur X", "Voir le post sur X", "Ouvrir le contenu"],
    field: "Lien du post sur X", back: "Retour", next: "Continuer", finished: "Terminé",
    done: ["Lien accepté", "Profil ouvert", "Publication ouverte", ""],
    invalid: "Utilisez un lien comme x.com/profil/status/123.",
    clipboard: "Appuyez longuement sur le champ ou utilisez Ctrl/⌘ + V.",
    first: "Appuyez d’abord sur « {action} ».", wait: "Patientez {n} s avant de continuer.",
    early: "Retour anticipé. Patientez encore {n} s.", ready: "Vous pouvez continuer."
  },
  hi: {
    language: "भाषा", edit: "सेटिंग", title: ["अपना लिंक", "अनलॉक करें"],
    privacy: "हम आपका लॉगिन या पासवर्ड नहीं माँगते।", by: "निर्माता",
    labels: ["पोस्ट", "फ़ॉलो", "रीपोस्ट", "लिंक"], tag: "{total} में से चरण {n}", unlock: "अनलॉक हो गया",
    headings: ["पोस्ट का लिंक पेस्ट करें", "@{x} को फ़ॉलो करें", "लाइक और रीपोस्ट करें", "आपका लिंक तैयार है!"],
    descriptions: ["X पर किसी पोस्ट का लिंक कॉपी करके यहाँ पेस्ट करें।", "X पर फ़ॉलो करें और यहाँ वापस आएँ।", "पोस्ट खोलें, लाइक और रीपोस्ट करें और वापस आएँ।", "सामग्री नए टैब में खोलें।"],
    buttons: ["पेस्ट करें", "X पर फ़ॉलो करें", "X पर पोस्ट खोलें", "लिंक खोलें"],
    field: "X पोस्ट का लिंक", back: "पीछे", next: "आगे बढ़ें", finished: "पूरा हुआ",
    done: ["लिंक स्वीकार हुआ", "प्रोफ़ाइल खुली", "पोस्ट खुली", ""],
    invalid: "x.com/profile/status/123 जैसा लिंक पेस्ट करें।",
    clipboard: "फ़ील्ड को दबाकर रखें या Ctrl/⌘ + V का उपयोग करें।",
    first: "पहले “{action}” दबाएँ।", wait: "आगे बढ़ने के लिए {n} सेकंड रुकें।",
    early: "आप जल्दी लौट आए। {n} सेकंड और रुकें।", ready: "अब आगे बढ़ सकते हैं।"
  }
};

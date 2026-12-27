// As listas seguem a ordem das cinco telas. {x} e {channel} são escritos como texto.
export const words = {
  pt: {
    language: "Idioma", title: ["Libere o", "link."],
    summary: "Cole o link de um post, siga no X, entre no Telegram e libere seu link.",
    how: "Como funciona", step: "Etapa {n}", tag: "Etapa {n} de 4", unlock: "Acesso",
    headings: ["Cole o link de um post", "Siga @{x}", "Entre no canal {channel}", "Curta e reposte", "Seu link"],
    descriptions: [
      "Copie o link de qualquer post do X.",
      "Abra o perfil, siga a conta no X e volte para esta página.",
      "Entre no canal do Telegram e volte para esta página.",
      "Abra o post, curta, reposte e volte para esta página.",
      "Toque no botão para abrir o link."
    ],
    buttons: ["Colar", "Seguir no X", "Entrar no Telegram", "Curtir e repostar", "Abrir"],
    telegram: "Entre no Telegram", field: "Link do post no X", back: "Voltar", next: "Avançar",
    count: "{n} de 4 etapas concluídas",
    done: ["Link aceito", "Perfil aberto", "Telegram aberto", "Post aberto", "Link liberado. Já pode abrir!"],
    invalid: "Use um link de post, como x.com/perfil/status/123.",
    clipboard: "Pressione o campo para colar ou use Ctrl/⌘ + V.",
    first: "Toque primeiro em “{action}”.", wait: "Aguarde {n} s para avançar.",
    early: "Você voltou cedo. Aguarde mais {n} s.", ready: "Já pode avançar."
  },
  en: {
    language: "Language", title: ["Open the", "drop."],
    summary: "Paste a post link, follow on X, join Telegram, and unlock your link.",
    how: "How it works", step: "Step {n}", tag: "Step {n} of 4", unlock: "Unlock",
    headings: ["Paste a post link", "Follow @{x}", "Join {channel}", "Like & Repost", "Your Link"],
    descriptions: [
      "Copy the link of any post on X.",
      "Tap the button, follow on X, then come back.",
      "Tap the button, join {channel} on Telegram, then come back.",
      "Tap the button, like and repost the post, then come back.",
      "Tap the button to open the link."
    ],
    buttons: ["Paste", "Follow on X", "Join Telegram", "Like & Repost", "Open"],
    telegram: "Join Telegram", field: "X post link", back: "Back", next: "Next", count: "{n} of 4 steps done",
    done: ["Post link accepted", "Profile opened", "Telegram opened", "Post opened", "Unlocked. Your link is ready."],
    invalid: "Paste a link to an X post, like x.com/username/status/123.",
    clipboard: "Press and hold the box, or use Ctrl/⌘ + V to paste.",
    first: "Tap “{action}” first.", wait: "Wait {n} s to continue.",
    early: "You came back too soon. Wait {n} s.", ready: "You can continue now."
  },
  es: {
    language: "Idioma", title: ["Abre el", "regalo."],
    summary: "Pega el enlace de un post, sigue en X y únete a Telegram para acceder.",
    how: "Cómo funciona", step: "Paso {n}", tag: "Paso {n} de 4", unlock: "Acceso",
    headings: ["Pega el enlace de un post", "Sigue a @{x}", "Únete a {channel}", "Me gusta y repost", "Tu enlace"],
    descriptions: [
      "Copia el enlace de cualquier publicación de X.",
      "Abre el perfil, sigue la cuenta en X y vuelve aquí.",
      "Únete al canal de Telegram y vuelve aquí.",
      "Abre la publicación, dale a Me gusta, repóstala y vuelve.",
      "Toca el botón para abrir el enlace."
    ],
    buttons: ["Pegar", "Seguir en X", "Unirse a Telegram", "Me gusta y repost", "Abrir"],
    telegram: "Únete a Telegram", field: "Enlace del post en X", back: "Atrás", next: "Siguiente", count: "{n} de 4 pasos completados",
    done: ["Enlace aceptado", "Perfil abierto", "Telegram abierto", "Publicación abierta", "Enlace desbloqueado."],
    invalid: "Usa un enlace como x.com/perfil/status/123.",
    clipboard: "Mantén pulsado el campo o usa Ctrl/⌘ + V.",
    first: "Toca primero «{action}».", wait: "Espera {n} s para continuar.",
    early: "Has vuelto pronto. Espera {n} s más.", ready: "Ya puedes continuar."
  },
  fr: {
    language: "Langue", title: ["Ouvrez le", "cadeau."],
    summary: "Collez un lien, suivez le compte sur X et rejoignez Telegram pour accéder au contenu.",
    how: "Comment ça marche", step: "Étape {n}", tag: "Étape {n} sur 4", unlock: "Accès",
    headings: ["Collez le lien d’un post", "Suivez @{x}", "Rejoignez {channel}", "Aimez et republiez", "Votre lien"],
    descriptions: [
      "Copiez le lien d’une publication sur X.",
      "Ouvrez le profil, suivez le compte sur X et revenez ici.",
      "Rejoignez le canal Telegram et revenez ici.",
      "Aimez la publication, republiez-la et revenez ici.",
      "Appuyez sur le bouton pour ouvrir le lien."
    ],
    buttons: ["Coller", "Suivre sur X", "Rejoindre Telegram", "Aimer et republier", "Ouvrir"],
    telegram: "Rejoignez Telegram", field: "Lien du post sur X", back: "Retour", next: "Suivant", count: "{n} étapes sur 4 terminées",
    done: ["Lien accepté", "Profil ouvert", "Telegram ouvert", "Publication ouverte", "Lien débloqué."],
    invalid: "Utilisez un lien comme x.com/profil/status/123.",
    clipboard: "Appuyez longuement sur le champ ou utilisez Ctrl/⌘ + V.",
    first: "Appuyez d’abord sur « {action} ».", wait: "Patientez {n} s avant de continuer.",
    early: "Retour anticipé. Patientez encore {n} s.", ready: "Vous pouvez continuer."
  },
  hi: {
    language: "भाषा", title: ["खोलें अपना", "लिंक"],
    summary: "पोस्ट का लिंक पेस्ट करें, X पर फ़ॉलो करें और Telegram से जुड़ें।",
    how: "यह कैसे काम करता है", step: "चरण {n}", tag: "4 में से चरण {n}", unlock: "अनलॉक",
    headings: ["पोस्ट का लिंक पेस्ट करें", "@{x} को फ़ॉलो करें", "{channel} से जुड़ें", "लाइक और रीपोस्ट करें", "आपका लिंक"],
    descriptions: [
      "X पर किसी भी पोस्ट का लिंक कॉपी करें।",
      "प्रोफ़ाइल खोलें, X पर फ़ॉलो करें और यहाँ वापस आएँ।",
      "Telegram चैनल से जुड़ें और यहाँ वापस आएँ।",
      "पोस्ट खोलें, लाइक और रीपोस्ट करें और वापस आएँ।",
      "लिंक खोलने के लिए बटन दबाएँ।"
    ],
    buttons: ["पेस्ट करें", "X पर फ़ॉलो करें", "Telegram से जुड़ें", "लाइक और रीपोस्ट करें", "खोलें"],
    telegram: "Telegram से जुड़ें", field: "X पोस्ट का लिंक", back: "पीछे", next: "आगे", count: "4 में से {n} चरण पूरे",
    done: ["लिंक स्वीकार हुआ", "प्रोफ़ाइल खुली", "Telegram खुला", "पोस्ट खुली", "लिंक अनलॉक हो गया।"],
    invalid: "x.com/profile/status/123 जैसा लिंक पेस्ट करें।",
    clipboard: "फ़ील्ड को दबाकर रखें या Ctrl/⌘ + V का उपयोग करें।",
    first: "पहले “{action}” दबाएँ।", wait: "आगे बढ़ने के लिए {n} सेकंड रुकें।",
    early: "आप जल्दी लौट आए। {n} सेकंड और रुकें।", ready: "अब आगे बढ़ सकते हैं।"
  }
};

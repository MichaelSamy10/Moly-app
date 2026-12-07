import { FaFacebookF, FaInstagram, FaTiktok, FaWhatsapp, FaYoutube, FaXTwitter, FaTelegram, FaSnapchat, FaPinterestP, FaLink } from "react-icons/fa6";

const ICONS: Record<string, { Icon: React.ComponentType<{ className?: string }>; color: string }> = {
  facebook: { Icon: FaFacebookF, color: "#1877F2" },
  instagram: { Icon: FaInstagram, color: "#E4405F" },
  tiktok: { Icon: FaTiktok, color: "#FE2C55" },
  whatsapp: { Icon: FaWhatsapp, color: "#25D366" },
  youtube: { Icon: FaYoutube, color: "#FF0000" },
  x: { Icon: FaXTwitter, color: "#888888" },
  twitter: { Icon: FaXTwitter, color: "#888888" },
  telegram: { Icon: FaTelegram, color: "#26A5E4" },
  snapchat: { Icon: FaSnapchat, color: "#FFC400" },
  pinterest: { Icon: FaPinterestP, color: "#E60023" },
};

export function socialMeta(platform: string) {
  return ICONS[platform.trim().toLowerCase()] ?? { Icon: FaLink, color: "currentColor" };
}

export function SocialIcon({ platform, className, colored }: { platform: string; className?: string; colored?: boolean }) {
  const { Icon, color } = socialMeta(platform);
  return (
    <span style={colored ? { color } : undefined} className="inline-flex">
      <Icon className={className} />
    </span>
  );
}

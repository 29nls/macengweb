import { Github, Instagram, Youtube, Linkedin, Globe } from 'lucide-react'

// Nama di setting `connect.links[].name` memetakan ke ikon. Nama tak dikenal
// jatuh ke Globe supaya baris baru tetap tampil dengan penanda netral.
export const SOCIAL_ICONS = {
  Discord: Linkedin,
  Instagram: Instagram,
  YouTube: Youtube,
  GitHub: Github,
}

export const socialIcon = (name) => SOCIAL_ICONS[name] || Globe

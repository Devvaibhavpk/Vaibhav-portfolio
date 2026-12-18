"use client";

import { motion } from "framer-motion";
import { Mail, Heart } from "lucide-react";
import { socialLinks } from "@/lib/data";

import { GithubIcon, LinkedinIcon, InstagramIcon } from "./SocialIcons";

const socials = [
  { icon: GithubIcon, href: socialLinks.github, label: "GitHub" },
  { icon: LinkedinIcon, href: socialLinks.linkedin, label: "LinkedIn" },
  { icon: InstagramIcon, href: socialLinks.instagram, label: "Instagram" },
  { icon: Mail, href: `mailto:${socialLinks.email}`, label: "Email", isLucide: true },
];

export default function Footer() {
  return (
    <footer className="relative border-t border-border/30">
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Left - Brand */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center md:text-left"
          >
            <p className="text-text-secondary text-sm flex items-center gap-1.5 justify-center md:justify-start">
              Designed & Developed with{" "}
              <Heart size={14} className="text-gold fill-gold" /> by{" "}
              <span className="text-gold font-semibold">Vaibhav P K</span>
            </p>
            <p className="text-text-muted text-xs mt-1">
              © {new Date().getFullYear()} All rights reserved.
            </p>
          </motion.div>

          {/* Right - Social Icons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3"
          >
            {socials.map((social) => {
              const Icon = social.icon;
              return (
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  className="p-2.5 rounded-lg bg-surface-light text-text-secondary hover:text-gold hover:bg-gold/10 transition-all duration-300"
                >
                  {social.isLucide ? (
                    <Mail size={18} />
                  ) : (
                    <Icon size={18} />
                  )}
                </motion.a>
              );
            })}
          </motion.div>
        </div>
      </div>
    </footer>
  );
}

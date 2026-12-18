"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Send,
  Mail,
  Download,
  User,
  MessageSquare,
  AtSign,
} from "lucide-react";
import SectionHeading from "./SectionHeading";
import { socialLinks } from "@/lib/data";

import { GithubIcon, LinkedinIcon, InstagramIcon } from "./SocialIcons";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();


    const subject = encodeURIComponent(
      `Portfolio Contact from ${formData.name}`
    );
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
    );
    window.location.href = `mailto:${socialLinks.email}?subject=${subject}&body=${body}`;
  };

  const contactInfo = [
    {
      icon: Mail,
      label: "Email",
      value: socialLinks.email,
      href: `mailto:${socialLinks.email}`,
      isLucide: true,
    },
    {
      icon: GithubIcon,
      label: "GitHub",
      value: "Devvaibhavpk",
      href: socialLinks.github,
      isLucide: false,
    },
    {
      icon: LinkedinIcon,
      label: "LinkedIn",
      value: "vaibhav-pk",
      href: socialLinks.linkedin,
      isLucide: false,
    },
    {
      icon: InstagramIcon,
      label: "Instagram",
      value: "pk_vaibhav_",
      href: socialLinks.instagram,
      isLucide: false,
    },
  ];

  return (
    <section id="contact" className="relative py-24 sm:py-32">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-[600px] h-[400px] rounded-full bg-gold/[0.03] blur-[150px]" />
      </div>

      <div className="section-body max-w-6xl mx-auto px-6 relative z-10">
        <SectionHeading
          title="Get in" highlight="touch"
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left - Contact Info */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div>
              <h3 className="text-2xl font-bold text-white font-[family-name:var(--font-outfit)] mb-3">
                Don&apos;t Be Shy!
              </h3>
              <p className="text-text-secondary leading-relaxed">
                Feel free to get in touch with me. I am always open to discussing
                new projects, creative ideas, or opportunities to be part of your
                vision.
              </p>
            </div>

            <div className="space-y-4">
              {contactInfo.map((item, index) => {
                const Icon = item.icon;
                return (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    viewport={{ once: true }}
                    whileHover={{ x: 5 }}
                    className="flex items-center gap-4 p-4 glass-card rounded-xl group"
                  >
                    <div className="p-2.5 rounded-lg bg-gold/10 text-gold group-hover:bg-gold group-hover:text-background transition-all duration-300">
                      {item.isLucide ? <Mail size={20} /> : <Icon size={20} />}
                    </div>
                    <div>
                      <p className="text-text-muted text-xs">{item.label}</p>
                      <p className="text-white text-sm font-medium group-hover:text-gold transition-colors">
                        {item.value}
                      </p>
                    </div>
                  </motion.a>
                );
              })}
            </div>

            {/* Resume Download */}
            <motion.a
              href="/resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="flex items-center justify-center gap-3 w-full py-4 bg-gold/10 text-gold border border-gold/30 rounded-xl hover:bg-gold/20 transition-all duration-300 font-semibold"
            >
              <Download size={20} />
              Download Resume
            </motion.a>
          </motion.div>

          {/* Right - Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              className="glass-card rounded-2xl p-8 space-y-6"
            >
              {/* Name */}
              <div>
                <label className="flex items-center gap-2 text-sm text-text-secondary mb-2">
                  <User size={14} />
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full bg-surface border border-border rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-text-muted focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  placeholder="John Doe"
                />
              </div>

              {/* Email */}
              <div>
                <label className="flex items-center gap-2 text-sm text-text-secondary mb-2">
                  <AtSign size={14} />
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  className="w-full bg-surface border border-border rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-text-muted focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
                  placeholder="john@example.com"
                />
              </div>

              {/* Message */}
              <div>
                <label className="flex items-center gap-2 text-sm text-text-secondary mb-2">
                  <MessageSquare size={14} />
                  Message
                </label>
                <textarea
                  required
                  rows={5}
                  value={formData.message}
                  onChange={(e) =>
                    setFormData({ ...formData, message: e.target.value })
                  }
                  className="w-full bg-surface border border-border rounded-xl px-4 py-3.5 text-white text-sm placeholder:text-text-muted focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all resize-none"
                  placeholder="Tell me about your project or idea..."
                />
              </div>

              {/* Submit */}
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 bg-gold text-background font-bold rounded-xl hover:bg-gold-light transition-all duration-300 gold-glow flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send size={18} /> Open email draft
              </motion.button>
              <p className="text-sm text-text-secondary">Review and send the message in your email app.</p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ['class'],
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    '50': '#eef9ff',
                    '100': '#d9f1ff',
                    '200': '#bce7ff',
                    '300': '#8edaff',
                    '400': '#58c3ff',
                    '500': '#32a5ff',
                    '600': '#1b85f5',
                    '700': '#146de1',
                    '800': '#1758b6',
                    '900': '#194b8f',
                    DEFAULT: 'hsl(var(--primary))',
                    foreground: 'hsl(var(--primary-foreground))'
                },
                gabay: {
                    teal: '#0d9488',
                    blue: '#2563eb',
                    purple: '#7c3aed',
                    // Added full orange palette here
                    orange: {
                        DEFAULT: '#f97316',
                        '50': '#fff7ed',
                        '100': '#ffedd5',
                        '200': '#fed7aa',
                        '300': '#fdba74',
                        '400': '#fb923c',
                        '500': '#f97316',
                        '600': '#ea580c',
                        '700': '#c2410c',
                        '800': '#9a3412',
                        '900': '#7c2d12',
                        '950': '#431407',
                    }
                },
                // Child-Friendly Mode Colors
                kids: {
                    primary: {
                        DEFAULT: '#FFB347', // Warm orange
                        light: '#FFD699',
                        dark: '#E5942E',
                    },
                    secondary: {
                        DEFAULT: '#87CEEB', // Sky blue
                        light: '#B0E0F0',
                        dark: '#5BACCE',
                    },
                    accent: {
                        DEFAULT: '#DDA0DD', // Soft purple (Plum)
                        light: '#EFC5EF',
                        dark: '#C580C5',
                    },
                    success: {
                        DEFAULT: '#90EE90', // Light green
                        light: '#B5F5B5',
                        dark: '#6BD56B',
                    },
                    warning: {
                        DEFAULT: '#FFD700', // Gold
                        light: '#FFE44D',
                        dark: '#CCB000',
                    },
                    danger: {
                        DEFAULT: '#FF6B6B', // Soft coral red
                        light: '#FF9999',
                        dark: '#E54545',
                    },
                    background: '#FFFEF5', // Cream white
                    surface: '#FFF9E6',    // Soft cream
                    text: '#4A4A4A',       // Soft dark
                    textLight: '#6B6B6B',
                    // Mascot-specific colors (Pou/Tamagotchi style)
                    gabby: {
                        primary: '#E8A862',   // Warm orange blob
                        secondary: '#F5C990', // Lighter orange
                        accent: '#FF6B6B',    // Nurse cap red
                    },
                    tala: {
                        primary: '#FF69B4',   // Pink blob
                        secondary: '#FFB6C1', // Light pink
                        accent: '#FFD700',    // Star gold
                    },
                    bantay: {
                        primary: '#4ECDC4',   // Teal blob
                        secondary: '#7DD8C7', // Light teal
                        accent: '#1A3A3A',    // Glasses dark
                    },
                },
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                card: {
                    DEFAULT: 'hsl(var(--card))',
                    foreground: 'hsl(var(--card-foreground))'
                },
                popover: {
                    DEFAULT: 'hsl(var(--popover))',
                    foreground: 'hsl(var(--popover-foreground))'
                },
                secondary: {
                    DEFAULT: 'hsl(var(--secondary))',
                    foreground: 'hsl(var(--secondary-foreground))'
                },
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))'
                },
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    foreground: 'hsl(var(--accent-foreground))'
                },
                destructive: {
                    DEFAULT: 'hsl(var(--destructive))',
                    foreground: 'hsl(var(--destructive-foreground))'
                },
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
                ring: 'hsl(var(--ring))',
                chart: {
                    '1': 'hsl(var(--chart-1))',
                    '2': 'hsl(var(--chart-2))',
                    '3': 'hsl(var(--chart-3))',
                    '4': 'hsl(var(--chart-4))',
                    '5': 'hsl(var(--chart-5))'
                }
            },
            fontFamily: {
                sans: [
                    'Inter',
                    'sans-serif'
                ]
            },
            backgroundImage: {
                'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
                glass: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)'
            },
            backdropBlur: {
                xs: '2px'
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                float: 'float 6s ease-in-out infinite',
                // Child-friendly animations (Pou/Tamagotchi style)
                'bounce-gentle': 'bounceGentle 1s ease-in-out infinite',
                'wiggle': 'wiggle 0.5s ease-in-out',
                'wave': 'wave 2s ease-in-out infinite',
                'breathe': 'breathe 3s ease-in-out infinite',
                'sparkle': 'sparkle 1.5s ease-in-out infinite',
                'hop': 'hop 0.6s ease-out',
                'celebrate': 'celebrate 0.8s ease-in-out',
                // Pou-specific animations
                'squish': 'squish 0.3s ease-out',
                'jiggle': 'jiggle 0.6s ease-in-out',
                'blink': 'blink 4s ease-in-out infinite',
                'float-slow': 'floatSlow 4s ease-in-out infinite',
                'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
                // Speaking animations
                'speak': 'speak 0.8s ease-in-out infinite',
                'mouth': 'mouth 0.3s ease-in-out infinite',
                'beak': 'beak 0.25s ease-in-out infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': {
                        transform: 'translateY(0)'
                    },
                    '50%': {
                        transform: 'translateY(-10px)'
                    }
                },
                // Child-friendly keyframes
                bounceGentle: {
                    '0%, 100%': {
                        transform: 'translateY(0)',
                    },
                    '50%': {
                        transform: 'translateY(-8px)',
                    }
                },
                wiggle: {
                    '0%, 100%': {
                        transform: 'rotate(0deg)',
                    },
                    '25%': {
                        transform: 'rotate(-5deg)',
                    },
                    '75%': {
                        transform: 'rotate(5deg)',
                    }
                },
                wave: {
                    '0%': {
                        transform: 'rotate(0deg)',
                    },
                    '10%': {
                        transform: 'rotate(14deg)',
                    },
                    '20%': {
                        transform: 'rotate(-8deg)',
                    },
                    '30%': {
                        transform: 'rotate(14deg)',
                    },
                    '40%': {
                        transform: 'rotate(-4deg)',
                    },
                    '50%': {
                        transform: 'rotate(10deg)',
                    },
                    '60%': {
                        transform: 'rotate(0deg)',
                    },
                    '100%': {
                        transform: 'rotate(0deg)',
                    }
                },
                breathe: {
                    '0%, 100%': {
                        transform: 'scale(1)',
                    },
                    '50%': {
                        transform: 'scale(1.05)',
                    }
                },
                sparkle: {
                    '0%, 100%': {
                        opacity: '1',
                        transform: 'scale(1)',
                    },
                    '50%': {
                        opacity: '0.7',
                        transform: 'scale(1.1)',
                    }
                },
                hop: {
                    '0%': {
                        transform: 'translateY(0) scaleY(1)',
                    },
                    '30%': {
                        transform: 'translateY(-15px) scaleY(1.1)',
                    },
                    '50%': {
                        transform: 'translateY(-20px) scaleY(1)',
                    },
                    '80%': {
                        transform: 'translateY(-5px) scaleY(0.95)',
                    },
                    '100%': {
                        transform: 'translateY(0) scaleY(1)',
                    }
                },
                celebrate: {
                    '0%': {
                        transform: 'scale(1) rotate(0deg)',
                    },
                    '25%': {
                        transform: 'scale(1.2) rotate(-5deg)',
                    },
                    '50%': {
                        transform: 'scale(1.2) rotate(5deg)',
                    },
                    '75%': {
                        transform: 'scale(1.1) rotate(-3deg)',
                    },
                    '100%': {
                        transform: 'scale(1) rotate(0deg)',
                    }
                },
                // Pou-specific keyframes
                squish: {
                    '0%': {
                        transform: 'scale(1, 1)',
                    },
                    '50%': {
                        transform: 'scale(1.1, 0.9)',
                    },
                    '100%': {
                        transform: 'scale(1, 1)',
                    }
                },
                jiggle: {
                    '0%, 100%': {
                        transform: 'rotate(0deg) scale(1)',
                    },
                    '25%': {
                        transform: 'rotate(-3deg) scale(1.02)',
                    },
                    '50%': {
                        transform: 'rotate(3deg) scale(0.98)',
                    },
                    '75%': {
                        transform: 'rotate(-2deg) scale(1.01)',
                    }
                },
                blink: {
                    '0%, 45%, 55%, 100%': {
                        transform: 'scaleY(1)',
                    },
                    '50%': {
                        transform: 'scaleY(0.1)',
                    }
                },
                floatSlow: {
                    '0%, 100%': {
                        transform: 'translateY(0) rotate(0deg)',
                    },
                    '25%': {
                        transform: 'translateY(-5px) rotate(1deg)',
                    },
                    '50%': {
                        transform: 'translateY(-8px) rotate(0deg)',
                    },
                    '75%': {
                        transform: 'translateY(-5px) rotate(-1deg)',
                    }
                },
                pulseGlow: {
                    '0%, 100%': {
                        opacity: '1',
                        filter: 'drop-shadow(0 0 5px rgba(255, 183, 71, 0.5))',
                    },
                    '50%': {
                        opacity: '0.9',
                        filter: 'drop-shadow(0 0 15px rgba(255, 183, 71, 0.8))',
                    }
                },
                // Speaking keyframes
                speak: {
                    '0%, 100%': {
                        transform: 'scale(1)',
                    },
                    '25%': {
                        transform: 'scale(1.02)',
                    },
                    '50%': {
                        transform: 'scale(1)',
                    },
                    '75%': {
                        transform: 'scale(1.01)',
                    }
                },
                mouth: {
                    '0%, 100%': {
                        transform: 'scaleY(1)',
                    },
                    '50%': {
                        transform: 'scaleY(0.6)',
                    }
                },
                beak: {
                    '0%, 100%': {
                        transform: 'translateY(0) scaleY(1)',
                    },
                    '50%': {
                        transform: 'translateY(3px) scaleY(0.7)',
                    }
                }
            },
            borderRadius: {
                lg: 'var(--radius)',
                md: 'calc(var(--radius) - 2px)',
                sm: 'calc(var(--radius) - 4px)'
            }
        }
    },
    plugins: [require("tailwindcss-animate")],
};
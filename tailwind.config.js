module.exports = Object.assign({
      theme: {
        extend: {
          fontFamily: {
            sans: ['Inter', 'system-ui', 'sans-serif'],
            display: ['Fraunces', 'Georgia', 'serif'],
          },
          colors: {
            dago: {
              950: '#070A10',
              900: '#0D131F',
              850: '#131B2C',
              800: '#1C273E',
              700: '#2A3B5C',
            },
            gold: {
              300: '#FDE68A',
              400: '#F59E0B',
              500: '#D97706',
              600: '#B45309',
            }
          }
        }
      }
    }, { content: ["./index.html", "./assets/js/*.js"] });

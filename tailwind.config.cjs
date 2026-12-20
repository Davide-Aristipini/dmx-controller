module.exports = {
    content: ['./index.html', './js/*.js'],
    safelist: [
        { pattern: /^(text|bg|border)-(red|green|blue|purple|yellow|orange|pink|cyan|gray)-(400|500|600|700)$/ },
    ],
};

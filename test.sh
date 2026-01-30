#!/bin/bash

echo "🧪 Probando la aplicación..."
echo ""

# Colores
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# Verificar estructura de archivos
echo -e "${BLUE}Verificando estructura de archivos...${NC}"

files=(
    "server.js"
    "package.json"
    "public/index.html"
    "public/styles.css"
    "public/app.js"
    ".gitignore"
    "README.md"
)

all_ok=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo -e "${GREEN}✓${NC} $file"
    else
        echo -e "${RED}✗${NC} $file (falta)"
        all_ok=false
    fi
done

echo ""

# Verificar .env
if [ -f ".env" ]; then
    echo -e "${GREEN}✓${NC} Archivo .env encontrado"
else
    echo -e "${RED}⚠${NC} Archivo .env no encontrado"
    echo "   Copia .env.example a .env y configura tus credenciales"
fi

echo ""

# Verificar node_modules
if [ -d "node_modules" ]; then
    echo -e "${GREEN}✓${NC} Dependencias instaladas"
else
    echo -e "${RED}⚠${NC} Dependencias no instaladas"
    echo "   Ejecuta: npm install"
fi

echo ""

if [ "$all_ok" = true ]; then
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}✓ Estructura del proyecto correcta${NC}"
    echo -e "${GREEN}========================================${NC}"
    echo ""
    echo -e "${BLUE}Para iniciar el servidor:${NC}"
    echo "npm start"
else
    echo -e "${RED}========================================${NC}"
    echo -e "${RED}⚠ Hay archivos faltantes${NC}"
    echo -e "${RED}========================================${NC}"
fi

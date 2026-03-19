const { PrismaClient } = require('./src/generated/prisma');
const prisma = new PrismaClient();

async function main() {
    const projects = await prisma.project.findMany();
    for (const proj of projects) {
        if (proj.data) {
            const data = JSON.parse(proj.data);
            console.log('Project:', proj.id);
            console.log('Files:', Object.keys(data));
            for (const [path, node] of Object.entries(data)) {
                if (node.type === 'file' && node.content && typeof node.content === 'string') {
                    if (node.content.toLowerCase().includes('decrease') || node.content.toLowerCase().includes('menos') || node.content.includes('-') || node.content.toLowerCase().includes('restar')) {
                        console.log('Found inside file:', path);
                        console.log(node.content);
                    }
                }
            }
        }
    }
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());

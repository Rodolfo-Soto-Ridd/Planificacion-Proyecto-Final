import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed de base de datos...');

  // Crear usuario de prueba
  const hashedPassword = await hashPassword('password123');
  
  const user = await prisma.user.upsert({
    where: { email: 'demo@taskflow.com' },
    update: {},
    create: {
      email: 'demo@taskflow.com',
      password: hashedPassword,
      name: 'Usuario Demo',
    },
  });

  console.log('✅ Usuario demo creado:', user.email);

  // Crear proyectos de ejemplo
  const project1 = await prisma.project.create({
    data: {
      name: 'Proyecto Personal',
      description: 'Tareas personales y hobbies',
      color: '#3B82F6',
      userId: user.id,
    },
  });

  const project2 = await prisma.project.create({
    data: {
      name: 'Trabajo',
      description: 'Tareas relacionadas con el trabajo',
      color: '#10B981',
      userId: user.id,
    },
  });

  console.log('✅ Proyectos creados');

  // Crear tareas de ejemplo
  const tasks = [
    {
      title: 'Configurar proyecto TaskFlow',
      description: 'Inicializar repositorio y configurar dependencias',
      status: 'DONE' as const,
      priority: 'HIGH' as const,
      projectId: project2.id,
      userId: user.id,
    },
    {
      title: 'Implementar autenticación',
      description: 'Crear sistema de login y registro con JWT',
      status: 'DONE' as const,
      priority: 'HIGH' as const,
      projectId: project2.id,
      userId: user.id,
    },
    {
      title: 'Diseñar interfaz de usuario',
      description: 'Crear wireframes y mockups del diseño',
      status: 'IN_PROGRESS' as const,
      priority: 'MEDIUM' as const,
      projectId: project2.id,
      userId: user.id,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // +7 días
    },
    {
      title: 'Escribir documentación',
      description: 'Documentar API y guía de usuario',
      status: 'TODO' as const,
      priority: 'MEDIUM' as const,
      projectId: project2.id,
      userId: user.id,
      dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // +14 días
    },
    {
      title: 'Hacer ejercicio',
      description: 'Rutina de ejercicios 30 minutos',
      status: 'TODO' as const,
      priority: 'LOW' as const,
      projectId: project1.id,
      userId: user.id,
      dueDate: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000), // +1 día
    },
    {
      title: 'Leer libro de TypeScript',
      description: 'Continuar con el capítulo 5',
      status: 'IN_PROGRESS' as const,
      priority: 'LOW' as const,
      projectId: project1.id,
      userId: user.id,
    },
  ];

  for (const taskData of tasks) {
    await prisma.task.create({ data: taskData });
  }

  console.log('✅ Tareas creadas');

  // Crear etiquetas
  const tags = [
    { name: 'Urgente', color: '#EF4444' },
    { name: 'Bug', color: '#F59E0B' },
    { name: 'Feature', color: '#3B82F6' },
    { name: 'Documentación', color: '#8B5CF6' },
  ];

  for (const tagData of tags) {
    await prisma.tag.create({ data: tagData });
  }

  console.log('✅ Etiquetas creadas');

  console.log('
🎉 Seed completado exitosamente!');
  console.log('📧 Email: demo@taskflow.com');
  console.log('🔑 Password: password123');
}

main()
  .catch((e) => {
    console.error('❌ Error durante el seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
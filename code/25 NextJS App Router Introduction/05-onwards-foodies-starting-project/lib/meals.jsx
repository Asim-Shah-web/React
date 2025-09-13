import fs from 'node:fs';
import xss from 'xss';
import slugify from 'slugify';
const sql=require('better-sqlite3');

const db= sql('meals.db');
export async function getData(){
  // throw new Error('error occured');
    // await new Promise((resolve)=> setTimeout(resolve,2000));
  return  db.prepare('SELECT * FROM MEALS').all();
}

export function getMeal(slug) {
  return db.prepare('SELECT * FROM meals WHERE slug = ?').get(slug);
}

export async function saveMeal(meal){
  meal.slug=slugify(meal.title,{lower: true});
  meal.instructions= xss(meal.instructions);

  const imageExtension= meal.image.name.split('.').pop();
 
   const imageName= `${meal.slug}.${imageExtension}`;
   
 const stream= fs.createWriteStream(`public/images/${imageName}`);
 const bufferImage= await meal.image.arrayBuffer();
stream.write(Buffer.from(bufferImage),(error)=>{
 if (error) {
      throw new Error('Saving image failed!');
    }
});

  meal.image = `/images/${imageName}`;

  db.prepare(`
    INSERT INTO meals
      (title, summary, instructions, creator, creator_email, image, slug)
    VALUES (
      @title,
      @summary,
      @instructions,
      @creator,
      @creator_email,
      @image,
      @slug
    )
  `).run(meal);

}

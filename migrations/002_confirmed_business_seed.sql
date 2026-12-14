INSERT IGNORE INTO materials(name,slug,description,category,sort_order)
SELECT seed.name,seed.slug,seed.description,seed.category,seed.sort_order
FROM (
  SELECT 'Newspaper' name,'newspaper' slug,'Newspapers and other recyclable newsprint.' description,'Paper' category,10 sort_order UNION ALL
  SELECT 'Old books and notebooks','old-books-notebooks','Used books and notebooks for recycling.','Paper',20 UNION ALL
  SELECT 'Cardboard boxes','cardboard-boxes','Cardboard boxes and other recyclable cardboard.','Paper',30 UNION ALL
  SELECT 'Office paper','office-paper','Paper from offices and commercial premises.','Paper',40 UNION ALL
  SELECT 'Magazines','magazines','Magazines and similar recyclable paper.','Paper',50 UNION ALL
  SELECT 'Plastic','plastic','Recyclable plastic materials.','Plastic',60 UNION ALL
  SELECT 'Iron','iron','Iron scrap.','Metal',70 UNION ALL
  SELECT 'Aluminium','aluminium','Aluminium scrap.','Metal',80 UNION ALL
  SELECT 'Copper','copper','Copper scrap.','Metal',90 UNION ALL
  SELECT 'Old and broken mobile phones','old-mobile-phones','Old or broken mobile phones for recyclable scrap handling.','Electronics',100 UNION ALL
  SELECT 'Old and broken laptops','old-laptops','Old or broken laptops for recyclable scrap handling.','Electronics',110 UNION ALL
  SELECT 'Other recyclable scrap','other-recyclable-scrap','Other recyclable scrap materials.','Other',120
) AS seed;

INSERT IGNORE INTO business_settings(setting_key,setting_value) VALUES
  ('business_name','R.H WASTE PAPER MART'),
  ('established','2007'),
  ('address','No. 181, Singana Chetty Street, Mount Road, Pudupet, Chennai – 600002.'),
  ('phone','9790991956'),
  ('whatsapp','8148275107'),
  ('email','ranidilli1970@gmail.com'),
  ('working_hours','Monday to Saturday: 10:00 AM – 9:00 PM, Sunday: 10:00 AM – 5:00 PM'),
  ('service_area','Pickup available throughout Chennai.'),
  ('pickup_minimum_kg','10'),
  ('pickup_policy','Bulk quantities: no vehicle charges. Smaller quantities: pickup charges may apply depending on quantity and circumstances.'),
  ('weighing','Digital weighing scale'),
  ('payment_methods','Cash and UPI');

-- CreateTable
CREATE TABLE "Province" (
    "id" VARCHAR(40) NOT NULL,
    "nameEn" VARCHAR(80) NOT NULL,
    "nameKm" VARCHAR(80) NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "Province_pkey" PRIMARY KEY ("id")
);

-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN "provinceId" VARCHAR(40);

-- CreateIndex
CREATE INDEX "Recipe_provinceId_idx" ON "Recipe"("provinceId");

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_provinceId_fkey" FOREIGN KEY ("provinceId") REFERENCES "Province"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Seed provinces
INSERT INTO "Province" ("id","nameEn","nameKm","lat","lng") VALUES
('banteay-meanchey','Banteay Meanchey','បន្ទាយមានជ័យ',13.75,102.99),
('battambang','Battambang','បាត់ដំបង',13.1,103.2),
('kampong-cham','Kampong Cham','កំពង់ចាម',11.99,105.46),
('kampong-chhnang','Kampong Chhnang','កំពង់ឆ្នាំង',12.25,104.67),
('kampong-speu','Kampong Speu','កំពង់ស្ពឺ',11.46,104.52),
('kampong-thom','Kampong Thom','កំពង់ធំ',12.71,104.89),
('kampot','Kampot','កំពត',10.61,104.18),
('kandal','Kandal','កណ្ដាល',11.48,105),
('kep','Kep','កែប',10.48,104.32),
('koh-kong','Koh Kong','កោះកុង',11.62,103.35),
('kratie','Kratie','ក្រចេះ',12.49,106.02),
('mondulkiri','Mondulkiri','មណ្ឌលគិរី',12.45,107.19),
('oddar-meanchey','Oddar Meanchey','ឧត្តរមានជ័យ',14.16,103.82),
('pailin','Pailin','ប៉ៃលិន',12.85,102.61),
('phnom-penh','Phnom Penh','ភ្នំពេញ',11.56,104.93),
('preah-sihanouk','Preah Sihanouk','ព្រះសីហនុ',10.63,103.5),
('preah-vihear','Preah Vihear','ព្រះវិហារ',13.8,104.98),
('prey-veng','Prey Veng','ព្រៃវែង',11.49,105.32),
('pursat','Pursat','ពោធិ៍សាត់',12.54,103.92),
('ratanakiri','Ratanakiri','រតនគិរី',13.74,106.99),
('siem-reap','Siem Reap','សៀមរាប',13.36,103.86),
('stung-treng','Stung Treng','ស្ទឹងត្រែង',13.53,105.97),
('svay-rieng','Svay Rieng','ស្វាយរៀង',11.09,105.8),
('takeo','Takeo','តាកែវ',10.99,104.78),
('tboung-khmum','Tboung Khmum','ត្បូងឃ្មុំ',11.9,105.65);

-- Assign existing sample recipes
UPDATE "Recipe" SET "provinceId"='kampong-cham' WHERE "id"='num-banh-chok';
UPDATE "Recipe" SET "provinceId"='siem-reap' WHERE "id"='fish-amok';
UPDATE "Recipe" SET "provinceId"='phnom-penh' WHERE "id"='beef-lok-lak';
UPDATE "Recipe" SET "provinceId"='kandal' WHERE "id"='nom-krok';
UPDATE "Recipe" SET "provinceId"='phnom-penh' WHERE "id"='kuy-teav';
UPDATE "Recipe" SET "provinceId"='kampot' WHERE "id"='bai-sach-chrouk';
UPDATE "Recipe" SET "provinceId"='battambang' WHERE "id"='samlor-korko';
UPDATE "Recipe" SET "provinceId"='kampong-chhnang' WHERE "id"='prahok-ktis';

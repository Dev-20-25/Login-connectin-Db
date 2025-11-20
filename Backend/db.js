import sql from 'mssql';
import dotenv from 'dotenv';
dotenv.config();

const sqlConfig = {
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  database: process.env.SQL_DATABASE,
  server: process.env.SQL_SERVER,
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  },
  options: {
    encrypt: false, // true for Azure
    trustServerCertificate: true,
  },
};



// ✅ Initialize SQL connection
export async function connectSQL() {
  try {
    if (!pool) {
      pool = await sql.connect(sqlConfig); // <-- initialize pool
      console.log('✅ SQL Connected');
    }
    return pool;
  } catch (err) {
    console.error('❌ SQL Connection Error:', err.message);
    throw err;
  }
}
let pool;


console.log("sqlvalue",process.env.SQL_USER, process.env.SQL_PASSWORD, process.env.SQL_DATABASE, process.env.SQL_SERVER);



export async function getUserByEmpId(emtId) {
  try {
    if (!pool) await connectSQL();
    const result = await pool.request()
      .input('emtId', sql.VarChar, emtId)
      .query(`
        SELECT u.*, p.ActiveDate
        FROM tblusers u
        LEFT JOIN PasswordExpiry p ON u.EmpId = p.EmpId
        WHERE u.EmpId = @emtId AND u.IsActive = 'y'
      `);
    console.log("SQL result:", result.recordset);
    return result.recordset[0];
  } catch (err) {
    console.error('❌ SQL Query Error:', err.message);
    console.log("Pool state:",pool)
    return null;
  }
}




export async function updateUserPassword(emtId, newPassword) {
  try {
    if (!pool) await connectSQL();

    // Start transaction
    const transaction = new sql.Transaction(pool);
    await transaction.begin();

    // 1️⃣ Update password in tblusers
    const request1 = new sql.Request(transaction);
    await request1
      .input('emtId', sql.VarChar, emtId)
      .input('newPassword', sql.VarChar, newPassword)
      .query(`
        UPDATE tblusers 
        SET Password = @newPassword
        WHERE EmpId = @emtId
      `);

    // 2️⃣ Update ActiveDate in PasswordExpiry
    const request2 = new sql.Request(transaction);
    await request2
      .input('emtId', sql.VarChar, emtId)
      .query(`
        UPDATE PasswordExpiry 
        SET ActiveDate = GETDATE()
        WHERE EmpId = @emtId
      `);

    // Commit transaction
    await transaction.commit();

    return true;
  } catch (err) {
    console.error('❌ SQL Update Password Error:', err.message);

    // Rollback on failure
    if (transaction && !transaction._aborted) {
      await transaction.rollback();
    }

    return false;
  }
}


// ✅ Get password age in days (helper)
export async function getPasswordAgeDays(emtId) {
  try {
    if (!pool) await connectSQL();
    const result = await pool.request()
      .input('emtId', sql.VarChar, emtId)
      .query(`
        SELECT DATEDIFF(DAY, ActiveDate, GETDATE()) AS DaysSinceChange
        FROM tblusers
        WHERE EmpId = @emtId AND IsActive = 'y'
      `);

    return result.recordset[0]?.DaysSinceChange ?? null;
  } catch (err) {
    console.error('❌ SQL Password Age Error:', err.message);
    return null;
  }
}

// ✅ Get all departments
export async function getDepartments() {
  try {
    if (!pool) await connectSQL();

    const result = await pool.request()
      .query(`SELECT DISTINCT Verticle 
              FROM tblusers 
              WHERE EmpId <> '' 
                AND Verticle IS NOT NULL 
                AND LTRIM(RTRIM(Verticle)) <> ''`);

    const departments = result.recordset
      .map(row => row.Verticle?.trim())
      .filter(v => v && v.length > 0);

    console.log('📦 Clean Departments from DB:', departments);

    return departments;
  } catch (err) {
    console.error('❌ SQL Get Departments Error:', err.message);
    return [];
  }
}

// ✅ Get employees by department
export async function getEmployeesByDepartment(department) {
  try {
    if (!pool) await connectSQL();
    const result = await pool.request()
      .input('department', sql.VarChar, department)
      .query(`SELECT userName 
              FROM tblusers 
              WHERE EmpId <> '' 
                AND Verticle = @department 
                AND IsActive = 'y'`);
    
    console.log("department", department);
    console.log(`📦 Active employees for ${department}:`, result.recordset);

    return result.recordset;
  } catch (err) {
    console.error('❌ SQL Get Employees Error:', err.message);
    return [];
  }
}

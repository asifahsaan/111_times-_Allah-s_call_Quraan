import pymysql

# Use PyMySQL as a drop-in replacement for mysqlclient (no C build needed on Windows).
pymysql.install_as_MySQLdb()

module.exports = function autorizar(...roles) {
    return (req, res, next) => {
        if (!req.usuario) return res.status(401).json({ erro: "Autenticação necessária" });
        if (!roles.includes(req.usuario.role)) return res.status(403).json({ erro: "Você não tem permissão para esta operação" });
        next();
    };
};
